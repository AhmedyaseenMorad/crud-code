var fullNameInput = document.getElementById("fullName");
var phoneNumberInput = document.getElementById("phoneNumber");
var emailAddressInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var isFavoriteInput = document.getElementById("isFavorite");
var isEmergencyInput = document.getElementById("isEmergency");

var saveContactBtn = document.getElementById("saveContactBtn");
var updateContactBtn = document.getElementById("updateContactBtn");
var searchInput = document.getElementById("searchInput");

var contactsData = [];
var updatedIndex = null;

var avatarColors = ["#6366f1", "#3b82f6", "#f97316", "#ef4444", "#ec4899", "#eab308", "#10b981"];

if (localStorage.getItem("contacts") !== null) {
    contactsData = JSON.parse(localStorage.getItem("contacts"));
}

function saveAndRefresh() {
    localStorage.setItem("contacts", JSON.stringify(contactsData));
    displayContacts();
}

function generateAvatar(name) {
    var cleanedName = name.trim();
    if (cleanedName === "") {
        return { initials: "??", color: "#333" };
    }

    var words = cleanedName.split(" ");
    var initials = "";
    
    if (words.length > 0 && words[0] !== "") {
        initials += words[0][0].toUpperCase();
    }
    if (words.length > 1 && words[words.length - 1] !== "") {
        initials += words[words.length - 1][0].toUpperCase();
    }

    if (initials.length > 2) {
        initials = initials.substring(0, 2);
    }

    var colorIndex = cleanedName.length % avatarColors.length;
    var color = avatarColors[colorIndex];

    return { initials: initials, color: color };
}

function addNewContact() {
    var contactInfo = {
        fullName: fullNameInput.value,
        phone: phoneNumberInput.value,
        email: emailAddressInput.value,
        address: addressInput.value,
        group: groupInput.value,
        notes: notesInput.value,
        isFav: isFavoriteInput.checked,
        isEmergency: isEmergencyInput.checked
    };

    contactsData.push(contactInfo);
    saveAndRefresh();
    closeModal();

    Swal.fire({
        title: "Contact Added Successfully",
        text: "(" + contactInfo.fullName + ") has been added to your contacts.",
        icon: "success"
    });

    clearModalData();
}

function setEditContactData(index) {
    var contact = contactsData[index];
    updatedIndex = index;

    fullNameInput.value = contact.fullName;
    phoneNumberInput.value = contact.phone;
    emailAddressInput.value = contact.email;
    addressInput.value = contact.address;
    groupInput.value = contact.group;
    notesInput.value = contact.notes;
    isFavoriteInput.checked = contact.isFav;
    isEmergencyInput.checked = contact.isEmergency;

    updateContactBtn.classList.remove("d-none");
    updateContactBtn.classList.add("d-flex");
    
    saveContactBtn.classList.remove("d-flex");
    saveContactBtn.classList.add("d-none");
    
    document.getElementById("contactModalLabel").innerHTML = "Edit Contact";
}

function editContact() {
    if (updatedIndex === null) return;

    contactsData[updatedIndex] = {
        fullName: fullNameInput.value,
        phone: phoneNumberInput.value,
        email: emailAddressInput.value,
        address: addressInput.value,
        group: groupInput.value,
        notes: notesInput.value,
        isFav: isFavoriteInput.checked,
        isEmergency: isEmergencyInput.checked
    };

    saveAndRefresh();

    Swal.fire({
        title: "Contact Updated Successfully",
        text: "(" + fullNameInput.value + ") has been updated.",
        icon: "success"
    });

    clearModalData();
    closeModal();
}

function deleteContact(index) {
    var targetName = contactsData[index].fullName;
    
    Swal.fire({
        title: "Are you sure you want to delete (" + targetName + ")?",
        text: "You won't be able to revert this action!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    }).then(function (result) {
        if (result.isConfirmed) {
            contactsData.splice(index, 1);
            saveAndRefresh();
            Swal.fire("Deleted!", "(" + targetName + ") has been deleted.", "success");
        }
    });
}

function toggleProperty(index, property) {
    if (property === "isFav") {
        contactsData[index].isFav = !contactsData[index].isFav;
    } else if (property === "isEmergency") {
        contactsData[index].isEmergency = !contactsData[index].isEmergency;
    }
    saveAndRefresh();
}

function clearModalData() {
    fullNameInput.value = "";
    phoneNumberInput.value = "";
    emailAddressInput.value = "";
    addressInput.value = "";
    groupInput.value = "";
    notesInput.value = "";
    isFavoriteInput.checked = false;
    isEmergencyInput.checked = false;

    updateContactBtn.classList.remove("d-flex");
    updateContactBtn.classList.add("d-none");

    saveContactBtn.classList.remove("d-none");
    saveContactBtn.classList.add("d-flex");

    document.getElementById("contactModalLabel").innerHTML = "Add New Contact";
    updatedIndex = null;
}

function closeModal() {
    var myModalEl = document.getElementById("contactModal");
    var modal = bootstrap.Modal.getInstance(myModalEl);
    if (!modal) {
        modal = new bootstrap.Modal(myModalEl);
    }
    modal.hide();
}

function displayContacts() {
    var cleanSearch = searchInput.value.trim().toLowerCase();
    
    var allContactsHtml = "";
    var favContactsHtml = "";
    var emergContactsHtml = "";
    
    var favCount = 0;
    var emergCount = 0;

    for (var i = 0; i < contactsData.length; i++) {
        var contact = contactsData[i];

        var nameMatch = contact.fullName.toLowerCase().indexOf(cleanSearch) !== -1;
        var emailMatch = contact.email.toLowerCase().indexOf(cleanSearch) !== -1;
        var phoneMatch = contact.phone.toLowerCase().indexOf(cleanSearch) !== -1;

        if (cleanSearch !== "" && !nameMatch && !emailMatch && !phoneMatch) {
            continue;
        }

        var avatar = generateAvatar(contact.fullName);
        var initials = avatar.initials;
        var color = avatar.color;

        var avatarClasses = "contact-avatar";
        if (contact.isEmergency) {
            avatarClasses += " emergency";
        }
        if (contact.isFav) {
            avatarClasses += " favorite";
        }

        var emergencyTagClass = "tag emergency";
        if (contact.isEmergency) {
            emergencyTagClass += " d-block";
        } else {
            emergencyTagClass += " d-none";
        }

        var favBtnClass = "contact-action favorite";
        if (contact.isFav) {
            favBtnClass += " active";
        }

        var emergBtnClass = "contact-action emergency";
        if (contact.isEmergency) {
            emergBtnClass += " active";
        }

        if (contact.isFav) {
            favCount++;
            favContactsHtml += '<div class="sidebar-contact-card">' +
                '<div class="sidebar-contact-avatar" style="background: ' + color + '">' + initials + '</div>' +
                '<div class="sidebar-contact-info">' +
                '<h5>' + contact.fullName + '</h5>' +
                '<p>' + contact.phone + '</p>' +
                '</div>' +
                '<a href="tel:' + contact.phone + '" class="sidebar-call-btn text-decoration-none"><i class="fas fa-phone"></i></a>' +
                '</div>';
        }

        if (contact.isEmergency) {
            emergCount++;
            emergContactsHtml += '<div class="sidebar-contact-card">' +
                '<div class="sidebar-contact-avatar" style="background: ' + color + '">' + initials + '</div>' +
                '<div class="sidebar-contact-info">' +
                '<h5>' + contact.fullName + '</h5>' +
                '<p>' + contact.phone + '</p>' +
                '</div>' +
                '<a href="tel:' + contact.phone + '" class="sidebar-call-btn text-decoration-none"><i class="fas fa-phone"></i></a>' +
                '</div>';
        }

        allContactsHtml += '<div class="col-md-6">' +
            '<div class="contact-card">' +
            '<div class="contact-header">' +
            '<div class="' + avatarClasses + '" style="background: ' + color + '">' + initials + '</div>' +
            '<div class="contact-info">' +
            '<h4>' + contact.fullName + '</h4>' +
            '</div>' +
            '</div>' +
            '<div class="contact-details">' +
            '<div class="contact-detail phone"><i class="fas fa-phone"></i> <span>' + contact.phone + '</span></div>' +
            '<div class="contact-detail email"><i class="fas fa-envelope"></i> <span>' + contact.email + '</span></div>' +
            '<div class="contact-detail address"><i class="fas fa-map-marker-alt"></i> <span>' + contact.address + '</span></div>' +
            '</div>' +
            '<div class="contact-tags">' +
            '<span class="tag other">' + contact.group + '</span>' +
            '<span class="' + emergencyTagClass + '"><i class="fas fa-heartbeat"></i> Emergency</span>' +
            '</div>' +
            '<div class="contact-actions">' +
            '<a href="tel:' + contact.phone + '" class="contact-action text-decoration-none call" title="Call"><i class="fas fa-phone"></i></a>' +
            '<a href="mailto:' + contact.email + '" class="contact-action text-decoration-none email" title="Email"><i class="fas fa-envelope"></i></a>' +
            '<button class="' + favBtnClass + '" onclick="toggleProperty(' + i + ', \'isFav\')" title="Favorite"><i class="far fa-star"></i></button>' +
            '<button class="' + emergBtnClass + '" onclick="toggleProperty(' + i + ', \'isEmergency\')" title="Emergency"><i class="far fa-heart"></i></button>' +
            '<button class="contact-action" onclick="setEditContactData(' + i + ')" data-bs-toggle="modal" data-bs-target="#contactModal" title="Edit"><i class="fas fa-edit"></i></button>' +
            '<button class="contact-action delete" onclick="deleteContact(' + i + ')" title="Delete"><i class="fas fa-trash"></i></button>' +
            '</div>' +
            '</div>' +
            '</div>';
    }

    if (allContactsHtml === "") {
        allContactsHtml = '<p class="alert alert-danger text-center">No contacts found</p>';
    }
    if (favContactsHtml === "") {
        favContactsHtml = '<p class="alert alert-danger text-center">No favorite contacts found</p>';
    }
    if (emergContactsHtml === "") {
        emergContactsHtml = '<p class="alert alert-danger text-center">No emergency contacts found</p>';
    }

    document.getElementById("rowData").innerHTML = allContactsHtml;
    document.getElementById("favoritesList").innerHTML = favContactsHtml;
    document.getElementById("emergencyList").innerHTML = emergContactsHtml;

    document.getElementById("contactsCount").textContent = contactsData.length;
    
    if (document.getElementById("totalContacts")) {
        document.getElementById("totalContacts").textContent = contactsData.length;
    }
    
    document.getElementById("favoritesCount").textContent = favCount;
    document.getElementById("emergencyCount").textContent = emergCount;
}

saveContactBtn.addEventListener("click", addNewContact);
updateContactBtn.addEventListener("click", editContact);
searchInput.addEventListener("input", displayContacts);
window.addEventListener("DOMContentLoaded", displayContacts);