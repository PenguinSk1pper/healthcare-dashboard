//Pages navigation
let nav = document.querySelector("#navigation").querySelectorAll("img");
let sections = document.querySelectorAll("section");

nav.forEach(element => {
    element.addEventListener("click", function() {
        sections.forEach(sec => {
            sec.style.display = "none";
        });

        let index = element.id.indexOf("-");
        let getSection = document.querySelector(`#${element.id.slice(0, index)}`);

        getSection.style.display = "flex";
    });
});

//Forms validation
function showError(field, message) {
    let errorMessage = document.createElement("span");
    errorMessage.textContent = message;
    errorMessage.classList.add("error-message");
    field.insertAdjacentElement("afterend", errorMessage);
}

function setError (field, message) {
    let old = field.parentElement.querySelector(".error-message");
    if (old)
        old.remove();
    field.classList.remove("input-error");

    if (message) {
        showError(field, message);
        field.classList.add("input-error");
    }
}

function checkValidityOfBirthDate(field) {
    let birthDate = new Date(field.value);
    let currentDate = new Date();

    let errorMessage = field.parentElement.querySelector(".error-message");
    if (!(birthDate.getDate() >= 1 && birthDate.getDate() <= 31 && birthDate.getMonth() >= 0 && birthDate.getMonth() <= 11 && birthDate.getFullYear() >= 1936 && birthDate.getFullYear() <= currentDate.getFullYear())) {
        if (!errorMessage)
            showError(field, "Data introdusa trebuie sa fie valida!");
        return false;
    }
    
    if (errorMessage) {
        errorMessage.remove();
        errorMessage = null;
    }

    let varsta = currentDate.getFullYear() - birthDate.getFullYear();
    if (currentDate.getMonth() < birthDate.getMonth() || (currentDate.getMonth() === birthDate.getMonth() && currentDate.getDate() < birthDate.getDate()))
        varsta--;

    if (varsta < 18) {
        showError(field, "Tebuie sa ai cel putin 18 ani!");
        return false;
    }

    return true;
}

function suntDoarLitere(str) {
    for (let i = 0; i < str.length; i++)
        if (str[i] !== " " && ((str[i] < 'a' || str[i] > 'z') && (str[i] < 'A' || str[i] > 'Z')))
            return false;

    return true;
}

function suntDoarCifre(str) {
    for (let i = 0; i < str.length; i++)
        if (str[i] > '9' || str[i] < '0')
            return false;

    return true;
}

function checkValidity(formular) {
   let valid = true;

    for (let field of formular.elements) {
        if (field.tagName === "FIELDSET" || field.type === "radio" ||
            field.type === "submit" || field.type === "button")
            continue;

        let value = field.value.trim();
        let message = "";

        if (field.required && value === "")
            message = "Câmpul este obligatoriu!";
        else if (field.type === "text" && (value.length < 3 || value.length > 50 || !suntDoarLitere(value)))
            message = "Introduceți între 3 și 50 de litere!";
        else if (field.type === "tel" && field.value.trim().length !== 8)
            message = "Format: +373 urmat de 8 cifre!";
        else if (field.type === "number" && value !== "" &&
                 (Number(value) < Number(field.min) || Number(value) > Number(field.max)))
            message = `Valoarea trebuie să fie între ${field.min} și ${field.max}!`;

        if (field.type !== "radio" && field.type !== "submit" && field.type !== "button")
            setError(field, message);

        if (message)
            valid = false;
    }

    let radioRows = formular.querySelectorAll(".radio-row");
    for (let radioRow of radioRows) {
        let radioOptions = radioRow.querySelectorAll('input[type="radio"]');
        let isChecked = false;
        for (let radioOption of radioOptions)
            if (radioOption.checked) {
                isChecked = true;
                break;
            }

        if (!isChecked) {
            valid = false;
        }
    };

    return valid;
}

function calculateIMC(weight, height) {
    return (weight/(Math.pow(Number(height)/100, 2))).toFixed(1);
}

//Save data
function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

//Load data
function loadData(key) {
    return JSON.parse(localStorage.getItem(key));
}

//Calculate age
function calculateAge(birthDate) {
    let today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();

    if (today.getMonth() < birthDate.getMonth() || (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate()))
        age--;

    return age;
}

//Corespond BMI category
function getImcCategory(imc) {
    switch(true) {
        case imc < 18.5: return "subponderal";
        case imc < 25: return "normal";
        case imc < 30: return "supraponderal"
        default: return "obezitate";
    }
}

function computeScore(data) {
    let score = 0;

    if (data.age >= 45 && data.age <= 54)
        score += 2;
    else if (data.age >= 55 && data.age <= 64)
        score += 3;
    else if (data.age > 64)
        score += 4;

    if (data.imc >= 25 && data.imc < 30)
        score++;
    else if (data.imc >= 30)
        score += 3;

    if (data.sex === "Barbat") {
        if (data.abd >= 94 && data.abd <= 102)
            score += 3;
        else if (data.abd > 102)
            score += 4;
    } else {
        if (data.abd >= 80 && data.abd <= 88)
            score += 3;
        else if (data.abd > 88)
            score += 4;
    }

    if (data.activity === "Nu")
        score += 2;

    if (data.food === "Nu in fiecare zi")
        score += 1;

    if (data.treatment === "Da")
        score += 2;

    if (data.bloodSugar === "Da")
        score += 5;

    if (data.kin === "Da: bunici, matusi, unchi, veri primari")
        score += 3;
    else if (data.kin === "Da: parinti, frati, surori, copii")
        score += 5;

    return score;
}

function getRiskLevel(score) {
    if (score < 7)
        return {
            level: "Scazut",
            probability: "1 din 100 va dezvolta boala",
            recommendations: [
                "Nu manca chipsuri si alta mancare nesanatoasa.",
                "Dute la sala de sport.",
                "Verifica-te mai des decat o data la 10 ani."
            ]
        };
    else if (score >= 7 && score <= 11)
        return {
            level: "Usor ridicat",
            probability: "1 din 25 va dezvolta boala",
            recommendations: [
                "Mananca mai multe legume si fructe(ananas).",
                "Plimba-te pana la linella macar 30 min.",
                "Verifica regulat greutatea si circumferinta abdomenala."
            ]
        };
    else if (score >= 12 && score <= 14)
        return {
            level: "Moderat",
            probability: "1 din 6 va dezvolta boala",
            recommendations: [
                "Mergeti la medic pentru a verifica glicemia.",
                "Reduceti greutatea corporala.",
                "Incepeti a consuma o cantitate mai putina de zahar (nu manca inghetata)."
            ]
        };
    else if (score >= 15 && score <= 20)
        return {
            level: "Inalt",
            probability: "1 din 3 va dezvolta boala",
            recommendations: [
                "Programati-va la endicrolog cat mai curand.",
                "Consultati un nutritionist pentru un plan alimentar (posibil corect)",
                "Efectuti analizele de glicemie si hemoglobina ridicata."
            ]
        };
    return {
        level: "Foarte inalt",
        probability: "1 din 2 va dezvolta boala",
        recommendations: [
            "Adresati-va urgent unui endocinolog (e deja tarziu)",
            "Efectuati de indata analizele pentru depistarea diabetului",
            "Respectati strict recomandarile medicului privind dieta si activitatea fizica."
        ]
    };
}

//Display form results
function renderResults(data) {
    document.querySelector("#result-placeholder").style.display = "none";
    document.querySelector("#result-content").style.display = "flex";

    document.querySelector("#imc-value").textContent = data.imc;
    placeIMCMarker(data.imc);
    document.querySelector("#imc-category").textContent = getImcCategory(data.imc);

    document.querySelector("#score-value").textContent = data.score;
    
    document.querySelector("#risk-level").textContent = data.risk.level;
    document.querySelector("#risk-probability").textContent = data.risk.probability;

    document.querySelector("#abd-value").textContent = data.abd + " cm";

    let list = document.querySelector("#recommendations-list");
    list.innerHTML = "";
    data.risk.recommendations.forEach(text => {
        let p = document.createElement("p");
        p.textContent = text;
        list.append(p);
    });
}

function placeIMCMarker(imc) {
    let min = 15;
    let max = 40;

    let limited = Math.min(Math.max(imc, min), max);
    let position = (limited - min) / (max - min) * 100;

    document.querySelector("#imc-scale-marker").style.left = position + "%";
}

//Form results
const evaluationFormular = document.getElementById("evaluation-formular");
evaluationFormular.addEventListener("submit", function(event) {
    event.preventDefault();

    if (!checkValidity(evaluationFormular))
        return;

    let dob = evaluationFormular.querySelector("#dob");
    if (!checkValidityOfBirthDate(dob))
        return;
    
    //Add results in data
    let form = evaluationFormular.elements;
    let data = {
        age: calculateAge(new Date(dob.value)),
        sex: form["sex"].value,
        height: Number(form["height"].value),
        weight: Number(form["weight"].value),
        abd: Number(form["abd"].value),
        activity: form["activity"].value,
        food: form["food"].value,
        treatment: form["treatment"].value,
        bloodSugar: form["blood-sugar"].value,
        kin: form["kin"].value
    };

    //Add IMC in data and form
    data.imc = Number(calculateIMC(data.weight, data.height));
    document.querySelector("#imc-display").textContent = data.imc;

    data.score = computeScore(data);
    data.risk = getRiskLevel(data.score);

    saveData("lastResult", data);
    renderResults(data);
});

//Gallery
let activeGalleryCategory = "all";
let galleryContainer = document.querySelector("#gallery-grid");
let galleryFilterButtons = document.querySelectorAll(".filter-btn");
displayImgByFilter("all"); //Afiseaza automat pentru categoria initiala toate

galleryFilterButtons.forEach(button => {
    button.addEventListener("click", () => {
        galleryFilterButtons.forEach(element => {
            element.classList.remove("active-btn");
        });

        button.classList.add("active-btn");
        activeGalleryCategory = button.id.slice(button.id.lastIndexOf("-") + 1, button.id.length);
        displayImgByFilter(activeGalleryCategory);
    });
});

function displayImgByFilter (category) {
    galleryContainer.innerHTML = "";

    if (category == "all") {
        galleryImages.forEach(image => {
            generateImg(image);
        });
    } else {
        galleryImages.forEach(image => {
            if (image.category == category) {
                generateImg(image);
            }
        });
    }
}

function generateImg(image) {
    let img = document.createElement("img");
    img.src = image.path;
    img.classList.add("gallery-img");
    img.alt = image.title;

    img.addEventListener("click", () => {
        openModal(galleryImages.indexOf(image));        
    });

    galleryContainer.append(img);
}

//Display modal of image
let currentImageIndex = 0;
function openModal(index) {
    currentImageIndex = index;
    //BLocking scroll
    document.querySelector("body").style.overflow = "hidden";

    document.querySelector("#gallery-modal").style.display = "flex";

    let img = galleryImages[index];
    document.querySelector("#modal-img").src = img.path;
    document.querySelector("#modal-img").alt = img.title;

    document.querySelector("#modal-title").textContent = img.title;
    document.querySelector("#modal-description").textContent = img.description;
    document.querySelector("#modal-position").textContent = `${index + 1}/${galleryImages.length}`;
}

//Close modal
function closeModal() {
    document.querySelector("body").style.overflow = "";
    document.querySelector("#gallery-modal").style.display = "none";
}

document.querySelector("#modal-close").addEventListener("click", closeModal);

document.addEventListener("keydown", (event) => {
    if (event.key == "Escape")
        closeModal();
});

document.querySelector("#gallery-modal").addEventListener("click", (event) => {
    if (event.target == document.querySelector("#gallery-modal"))
        closeModal();
});

//Next image
function nextImage() {
    if (document.querySelector("#gallery-modal").style.display !== "flex")
        return;

    if (activeGalleryCategory == "all") {
        if (currentImageIndex + 1 < galleryImages.length)
            return openModal(currentImageIndex + 1);
        return openModal(0);
    }

    let index = currentImageIndex + 1;
    while (index < galleryImages.length) {
        if (galleryImages[index].category == activeGalleryCategory)
            return openModal(index);

        index++;
    }

    index = 0;
    while (galleryImages[index].category != activeGalleryCategory) {
        index++;
    }
    return openModal(index);
}

document.querySelector("#modal-next").addEventListener("click", () => {
    nextImage();
});

document.addEventListener("keydown", (event) => {
    if (event.key == "ArrowRight")
        nextImage();
});

//Previous image
function prevImage() {
    if (document.querySelector("#gallery-modal").style.display !== "flex")
        return;

    if (activeGalleryCategory == "all") {
        if (currentImageIndex - 1 >= 0)
            return openModal(currentImageIndex - 1);
        return openModal(galleryImages.length - 1);
    }

    let index = currentImageIndex - 1;
    while (index >= 0) {
        if (galleryImages[index].category == activeGalleryCategory)
            return openModal(index);

        index--;
    }

    index = galleryImages.length - 1;
    while (galleryImages[index].category != activeGalleryCategory) {
        index--;
    }
    return openModal(index);
}

document.querySelector("#modal-prev").addEventListener("click", () => {
    prevImage();
});

document.addEventListener("keydown", (event) => {
    if (event.key == "ArrowLeft")
        prevImage();
});

//Appointments
let specialties = [];
let doctorsGrid = document.querySelector("#doctors-grid");
doctorsGrid.style.display = "grid";
doctors.forEach(doctor => {
    generateDoctorCard(doctor);
    if (!specialties.includes(doctor.speciality))
        specialties.push(doctor.speciality);
});

function generateDoctorCard(doctor) {
    let card = document.createElement("div");
    card.classList.add("doctor-card");

    let cardImg = document.createElement("img");
    cardImg.src = doctor.imgPath;
    cardImg.alt = doctor.name;
    cardImg.id = "doctor-card-img";

    card.append(cardImg);

    let cardInfo = document.createElement("div");
    cardInfo.id = "doctor-card-info";

    let name = document.createElement("h2");
    name.textContent = doctor.name;
    name.id = "doctor-name";
    cardInfo.append(name);

    let schedule = document.createElement("p");
    schedule.innerHTML = `Program de lucru:<br>${doctor.open} - ${doctor.close}`;
    schedule.id = "doctor-schedule";
    cardInfo.append(schedule);

    let speciality = document.createElement("p");
    speciality.textContent = doctor.speciality
    speciality.id = "doctor-speciality";
    cardInfo.append(speciality);

    card.append(cardInfo);

    doctorsGrid.append(card);
}

specialties.forEach(speciality => {
    let button = document.createElement("button");
    button.textContent = speciality;
    button.type = "button";
    button.classList.add("doctor-filter-btn");
    document.querySelector("#doctor-filters").append(button);
});

let activeDoctorSpeciality = "Toti"; 
let doctorsFilterButtons = document.querySelectorAll(".doctor-filter-btn");
doctorsFilterButtons.forEach(button => {
    button.addEventListener("click", () => {
        doctorsFilterButtons.forEach(element => {
            element.classList.remove("active-btn");
        });

        button.classList.add("active-btn");
        activeDoctorSpeciality = button.textContent;
        displayDoctorsByFilter(activeDoctorSpeciality);
    });
});

function displayDoctorsByFilter (speciality) {
    document.querySelector("#doctors-grid").innerHTML = "";

        if (speciality === "Toti") {
            doctors.forEach(doctor => {
                generateDoctorCard(doctor);
            });
        } else {
            doctors.forEach(doctor => {
                if (doctor.speciality === speciality)
                    generateDoctorCard(doctor);
            });
        }
}

//Add doctors list in appointment formular select
let appointmentFormularDoctors = document.querySelector("#appointment-doctor");
doctors.forEach(doctor => {
    let option = document.createElement("option");
    option.value = doctor.name;
    option.textContent = doctor.name;
    appointmentFormularDoctors.append(option);
});

function timeToMinutes(text) {
    let time = text.split(":");
    return Number(time[0] * 60) + Number(time[1]);
}

function minutesToTime(total) {
    let hours = Math.floor(total / 60);
    let minutes = total % 60;

    if (hours < 10) 
        hours = "0" + hours;
    if (minutes < 10) 
        minutes = "0" + minutes;

    return hours + ':' + minutes;
}

function formatDate(isoDate) {
    let date = isoDate.split("-");
    return `${date[2]}.${date[1]}.${date[0]}`;
}

function generateSlots(doctor, date) {
    let slots = [];
    let start = timeToMinutes(doctor.open);
    let end = timeToMinutes(doctor.close);

    let appointments = loadData("appointments");
    if (!appointments)
        appointments = [];

    let taken = appointments.filter(a => a.doctor === doctor.name && a.date === date).map(a => a.time);

    for (let t = start; t + doctor.time <= end; t += doctor.time) {
        let slot = minutesToTime(t);
        if (!taken.includes(slot))
            slots.push(slot);
    }

    return slots;
}

function daysUntil(isoDate) {
    let date = isoDate.split("-").map(Number);
    let target = new Date(date[0], date[1] - 1, date[2]);

    let now = new Date();
    let today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return Math.round((target - today) / 86400000);
}

function getNextAppointment() {
    let appointments = [];
    if(loadData("appointments"))
        appointments = loadData("appointments");

    let now = new Date();
    let future = appointments.filter(ap => {
        let date = ap.date.split("-").map(Number);
        let time = ap.time.split(":").map(Number);
        return new Date(date[0], date[1] - 1, date[2], time[0], time[1]) >= now;
    });

    future.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    if (future[0])
        return future[0];
    return null;
}

function renderUpcoming(appointment) {
    let placeholder = document.querySelector("#upcoming-placeholder");
    let content = document.querySelector("#upcoming-content");

    if (!appointment) {
        placeholder.style.display = "block";
        content.style.display = "none";
        return;
    }

    placeholder.style.display = "none";
    content.style.display = "flex";

    let arrival = minutesToTime(timeToMinutes(appointment.time) - 15);
    let days = daysUntil(appointment.date);

    document.querySelector("#appointment-number").textContent = appointment.id;
    document.querySelector("#upcoming-doctor").textContent = "dr. " + appointment.doctor;
    document.querySelector("#upcoming-date").textContent = formatDate(appointment.date);
    document.querySelector("#upcoming-time").textContent = appointment.time;
    document.querySelector("#upcoming-arrival").textContent = arrival;

    let text = days + " zile";
    if (days === 0)
        text = "astăzi";
    else if (days === 1)
        text = "mâine";

    document.querySelector("#upcoming-days").textContent = text;

    if (appointment.createdAt) {
        let created = new Date(appointment.createdAt);
        document.querySelector("#upcoming-created").textContent = "Inregistrat la " + created.toLocaleString("ro-RO");
    }
}

function setDateLimits() {
    let today = new Date();

    let tomorrow = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + 1
    );

    let maxDate = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + 30
    );

    function formatDate(date) {
        let year = date.getFullYear();
        let month = String(date.getMonth() + 1).padStart(2, "0");
        let day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    appointmentDateInput.min = formatDate(tomorrow);
    appointmentDateInput.max = formatDate(maxDate);
}

const appointmentDoctorSelect = document.querySelector("#appointment-doctor");
const appointmentDateInput = document.querySelector("#appointment-date");
const appointmentTimeSelect = document.querySelector("#appointment-time");

function fillTimeSelect() {
    appointmentTimeSelect.innerHTML = '<option value="">Alege ora</option>';

    let doctor = doctors.find(d => d.name === appointmentDoctorSelect.value);
    if (!doctor || appointmentDateInput.value === "")
        return;

    generateSlots(doctor, appointmentDateInput.value).forEach(slot => {
        let option = document.createElement("option");
        option.value = slot;
        option.textContent = slot;
        appointmentTimeSelect.append(option);
    });
}

appointmentDateInput.addEventListener("change", () => {
    let doctor = doctors.find(
        d => d.name === appointmentDoctorSelect.value
    );

    let selectedDate = new Date(appointmentDateInput.value + "T00:00:00");

    if (!doctor.workingDays.includes(selectedDate.getDay())) {
        alert("Medicul nu lucrează în această zi!");

        appointmentDateInput.value = "";
    }

    fillTimeSelect();
});

appointmentDoctorSelect.addEventListener("change", () => {
    appointmentDateInput.disabled = appointmentDoctorSelect.value === "";

    appointmentDateInput.value = "";

    setDateLimits();
    fillTimeSelect();
});
appointmentDateInput.addEventListener("change", fillTimeSelect);

//Appointments form
const appointmentFormular = document.querySelector("#appointments-formular");
appointmentFormular.addEventListener("submit", function(event) {
    event.preventDefault();

    if (!checkValidity(appointmentFormular))
        return;

    let appointments = loadData("appointments");
    if (!appointments)
        appointments = [];

    let lastNumber = loadData("lastAppointmentNumber") || 0;
    lastNumber++;
    saveData("lastAppointmentNumber", lastNumber);

    let newAppointment = {
        id: "INR-" + String(lastNumber).padStart(4, "0"),
        doctor: appointmentDoctorSelect.value,
        date: appointmentDateInput.value,
        time: appointmentTimeSelect.value,
        name: document.querySelector("#patient-name").value.trim(),
        phone: document.querySelector("#patient-phone").value.trim(),
        createdAt: new Date().toISOString()
    };
    appointments.push(newAppointment);

    saveData("appointments", appointments);
    renderAppointmentsList();
    renderUpcoming(newAppointment);
    appointmentForReminder = newAppointment;
    document.querySelector("#reminder-suggestion").style.display = "flex";

    appointmentFormular.reset();
    appointmentDateInput.disabled = true;
    fillTimeSelect();
});

function renderAppointmentsList() {
    let list = document.querySelector("#appointments-list");
    let placeholder = document.querySelector("#appointments-list-placeholder");
    let appointments = loadData("appointments") || [];

    list.innerHTML = "";
    if (appointments.length === 0)
        placeholder.style.display = "block";
    else
        placeholder.style.display = "none";

    appointments.forEach(appointment => {
        let item = document.createElement("div");
        item.classList.add("appointment-item");

        let id = document.createElement("span");
        id.textContent = appointment.id
        id.classList.add("appointment-id");

        let info = document.createElement("div");
        info.classList.add("appointment-info");

        let title = document.createElement("h3");
        title.textContent = appointment.doctor;

        let when = document.createElement("p");
        when.textContent = `${formatDate(appointment.date)}, ${appointment.time}`;

        info.append(title, when);

        let cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.classList.add("cancel-btn");
        cancelButton.textContent = "Anulează";
        cancelButton.id = appointment.id;

        item.append(id, info, cancelButton);
        list.append(item);
    });
}

document.querySelector("#appointments-list").addEventListener("click", (event) => {
    if (!event.target.classList.contains("cancel-btn"))
        return;

    if (!confirm("Anulați această înregistrare?"))
        return;

    let appointments = [];
    if (loadData("appointments"))
        appointments = loadData("appointments");
    appointments = appointments.filter(a => a.id !== event.target.id);
    saveData("appointments", appointments);

    renderAppointmentsList();
    renderUpcoming(getNextAppointment());
    fillTimeSelect();
});

renderAppointmentsList();
renderUpcoming(getNextAppointment());

//Reminders
const reminderForm = document.querySelector("#reminders-formular");
const reminderModal = document.querySelector("#reminder-modal");
const reminderAudio = document.querySelector("#reminder-audio");
const enableSoundBtn = document.querySelector("#enable-sound-btn");

let reminderSoundEnabled = false;
let activeReminderId = null;
let appointmentForReminder = null;

function loadReminders() {
    if (loadData("reminders"))
        return loadData("reminders");
    return [];
}

function saveReminders(reminders) {
    saveData("reminders", reminders);
}

function toDatetimeLocal(date) {
    let year = date.getFullYear();
    let month = date.getMonth() + 1;
    let day = date.getDate();
    let hours = date.getHours();
    let minutes = date.getMinutes();

    if (month < 10) month = "0" + month;
    if (day < 10) day = "0" + day;
    if (hours < 10) hours = "0" + hours;
    if (minutes < 10) minutes = "0" + minutes;

    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function getReminderTime(reminder) {
    return new Date(reminder.snoozeUntil || reminder.datetime);
}

function formatTimeLeft(date) {
    let minutes = Math.floor((date - new Date()) / 60000);
    if (minutes < 1)
        return "acum";

    let days = Math.floor(minutes / 1440);
    let hours = Math.floor((minutes % 1440) / 60);
    let mins = minutes % 60;

    let text = "peste";
    if (days > 0)
        text += ` ${days} z`;
    if (hours > 0)
        text += ` ${hours} h`;
    if (mins > 0 && days === 0)
        text += ` ${mins} min`;

    return text;
}

function rescheduleDaily(reminder) {
    let next = new Date(reminder.datetime);
    let now = new Date();

    do {
        next.setDate(next.getDate() + 1);
    } while (next <= now);

    reminder.datetime = toDatetimeLocal(next);
    reminder.snoozeUntil = null;
}

function validateReminderForm() {
    let valid = true;

    let type = document.querySelector("#reminder-type");
    let title = document.querySelector("#reminder-title");
    let datetime = document.querySelector("#reminder-datetime");
    let repeat = document.querySelector("#reminder-repeat");
    let notifyRow = document.querySelector("#reminder-notify-group .radio-row");

    function check(field, message) {
        setError(field, message);
        if (message)
            valid = false;
    }

    check(type, type.value === "" ? "Alege tipul memento-ului!" : "");

    let titleValue = title.value.trim();
    check(title, titleValue.length < 3 || titleValue.length > 40
        ? "Titlul trebuie sa aiba intre 3 și 40 de caractere!" : "");

    let datetimeMessage = "";
    if (datetime.value === "")
        datetimeMessage = "Alege data si ora!";
    else if (new Date(datetime.value) <= new Date())
        datetimeMessage = "Data si ora trebuie să fie în viitor!";
    check(datetime, datetimeMessage);

    check(repeat, repeat.value === "" ? "Alege repetarea!" : "");

    let anyNotify = document.querySelector("#notify-visual").checked ||
                    document.querySelector("#notify-sound").checked;
    check(notifyRow, anyNotify ? "" : "Bifează cel puțin un tip de notificare!");

    return valid;
}

//eroarea dispare cand utilizatorul corecteaza campul
reminderForm.addEventListener("input", (event) => {
    if (event.target.type === "checkbox")
        setError(document.querySelector("#reminder-notify-group .radio-row"), "");
    else if (event.target.classList.contains("input-error"))
        setError(event.target, "");
});

reminderForm.addEventListener("change", (event) => {
    if (event.target.type === "checkbox")
        setError(document.querySelector("#reminder-notify-group .radio-row"), "");
    else if (event.target.classList.contains("input-error"))
        setError(event.target, "");
});

//Crearea memento
reminderForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validateReminderForm())
        return;

    let reminders = loadReminders();
    reminders.push({
        id: Date.now(),
        type: document.querySelector("#reminder-type").value,
        title: document.querySelector("#reminder-title").value.trim(),
        datetime: document.querySelector("#reminder-datetime").value,
        repeat: document.querySelector("#reminder-repeat").value,
        visual: document.querySelector("#notify-visual").checked,
        sound: document.querySelector("#notify-sound").checked,
        status: "active",
        snoozeUntil: null
    });

    saveReminders(reminders);
    reminderForm.reset();
    renderReminders();
});

function renderReminders() {
    let list = document.querySelector("#reminders-list");
    let placeholder = document.querySelector("#reminders-list-placeholder");
    let reminders = loadReminders();

    reminders.sort((a, b) => getReminderTime(a) - getReminderTime(b));

    list.innerHTML = "";
    if (reminders.length === 0)
        placeholder.style.display = "block";
    else
        placeholder.style.display = "none";

    reminders.forEach(reminder => {
        let time = getReminderTime(reminder);
        let local = toDatetimeLocal(time);

        let item = document.createElement("div");
        item.classList.add("reminder-item");
        if (reminder.status !== "active")
            item.classList.add(reminder.status);

        let info = document.createElement("div");
        info.classList.add("reminder-info");

        let head = document.createElement("div");
        head.classList.add("reminder-head");

        let type = document.createElement("span");
        type.classList.add("reminder-type");
        type.textContent = reminder.type;

        let title = document.createElement("h3");
        title.textContent = reminder.title;

        head.append(type, title);

        let when = document.createElement("p");
        let repeatText;
        if (reminder.repeat === "daily")
            repeatText = "zilnic";
        else
            repeatText = "o singura data";
        when.textContent = `${formatDate(local.slice(0, 10))}, ${local.slice(11)} - ${repeatText}`;

        let left = document.createElement("p");
        left.classList.add("reminder-left");
        if (reminder.status === "missed")
            left.textContent = "Ratat";
        else if (reminder.status === "done")
            left.textContent = "Efectuat";
        else
            left.textContent = formatTimeLeft(time);

        info.append(head, when, left);

        let deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.classList.add("delete-btn");
        deleteButton.textContent = "Sterge";
        deleteButton.dataset.id = reminder.id;

        item.append(info, deleteButton);
        list.append(item);
    });
}

document.querySelector("#reminders-list").addEventListener("click", (event) => {
    if (!event.target.classList.contains("delete-btn"))
        return;

    let reminders = loadReminders().filter(r => String(r.id) !== event.target.dataset.id);
    saveReminders(reminders);
    renderReminders();
});

function checkReminders() {
    if (activeReminderId !== null) // o fereastra e deja deschisa
        return;

    let now = new Date();
    let due = loadReminders().find(r => r.status === "active" && getReminderTime(r) <= now);

    if (due)
        showReminderModal(due);
}

function showReminderModal(reminder) {
    activeReminderId = reminder.id;

    document.querySelector("#reminder-modal-type").textContent = reminder.type;
    document.querySelector("#reminder-modal-title").textContent = reminder.title;
    reminderModal.style.display = "flex";

    if (reminder.sound && reminderSoundEnabled) {
        reminderAudio.currentTime = 0;
        reminderAudio.play().catch(() => {});
    }
}

function closeReminderModal(action) {
    let reminders = loadReminders();
    let reminder = reminders.find(r => r.id === activeReminderId);

    if (reminder) {
        if (action === "snooze") {
            reminder.snoozeUntil = toDatetimeLocal(new Date(Date.now() + 10 * 60000));
        } else if (reminder.repeat === "daily") {
            rescheduleDaily(reminder);
        } else {
            reminder.status = "done";
            reminder.snoozeUntil = null;
        }
        saveReminders(reminders);
    }

    reminderAudio.pause();
    reminderAudio.currentTime = 0;
    reminderModal.style.display = "none";
    activeReminderId = null;
    renderReminders();
}

document.querySelector("#reminder-done").addEventListener("click", () => closeReminderModal("done"));
document.querySelector("#reminder-snooze").addEventListener("click", () => closeReminderModal("snooze"));
document.querySelector("#reminder-close").addEventListener("click", () => closeReminderModal("close"));

function markMissedReminders() {
    let reminders = loadReminders();
    let now = new Date();

    reminders.forEach(reminder => {
        if (reminder.status !== "active" || getReminderTime(reminder) >= now)
            return;

        if (reminder.repeat === "daily")
            rescheduleDaily(reminder);
        else
            reminder.status = "missed";
    });

    saveReminders(reminders);
}

enableSoundBtn.addEventListener("click", () => {
    reminderAudio.play().then(() => {
        reminderAudio.pause();
        reminderAudio.currentTime = 0;
        reminderSoundEnabled = true;
        enableSoundBtn.classList.add("sound-on");
        enableSoundBtn.textContent = "Sunet activat";
    });
});

document.querySelector("#suggestion-decline").addEventListener("click", () => {
    document.querySelector("#reminder-suggestion").style.display = "none";
});

document.querySelector("#suggestion-accept").addEventListener("click", () => {
    if (!appointmentForReminder)
        return;

    let date = appointmentForReminder.date.split("-").map(Number);
    let time = appointmentForReminder.time.split(":").map(Number);
    let when = new Date(date[0], date[1] - 1, date[2], time[0] - 1, time[1]); // cu o ora inainte

    if (when <= new Date()) {
        alert("Consultatia are loc peste mai putin de o ora, memento-ul nu mai poate fi creat.");
    } else {
        let reminders = loadReminders();
        reminders.push({
            id: Date.now(),
            type: "Consultație",
            title: "Consultație la dr. " + appointmentForReminder.doctor,
            datetime: toDatetimeLocal(when),
            repeat: "once",
            visual: true,
            sound: true,
            status: "active",
            snoozeUntil: null
        });
        saveReminders(reminders);
        renderReminders();
    }

    document.querySelector("#reminder-suggestion").style.display = "none";
});

markMissedReminders();
renderReminders();
setInterval(checkReminders, 30000);
setInterval(renderReminders, 60000);

//Slider
const sliderSlides = document.querySelector("#slider-slides");
const sliderDots = document.querySelector("#slider-dots");
const slider = document.querySelector("#slider");

let currentSlide = 0;
let sliderTimer = null;

function buildSlider() {
    galleryImages.forEach((image, index) => {
        let slide = document.createElement("div");
        slide.classList.add("slide");

        let img = document.createElement("img");
        img.src = image.path;
        img.alt = image.title;
        img.onerror = () => {
            img.onerror = null;
            img.src = "img/placeholder.jpg";
        };

        let caption = document.createElement("span");
        caption.classList.add("slide-caption");
        caption.textContent = image.title;

        slide.append(img, caption);
        sliderSlides.append(slide);

        let dot = document.createElement("button");
        dot.type = "button";
        dot.classList.add("slider-dot");
        dot.setAttribute("aria-label", "Imaginea " + (index + 1));
        dot.addEventListener("click", () => {
            showSlide(index);
            startSlider();
        });
        sliderDots.append(dot);
    });
}

function showSlide(index) {
    let slides = sliderSlides.querySelectorAll(".slide");
    let dots = sliderDots.querySelectorAll(".slider-dot");

    if (index >= slides.length)
        index = 0;
    if (index < 0)
        index = slides.length - 1;

    slides.forEach(slide => slide.classList.remove("active"));
    dots.forEach(dot => dot.classList.remove("active"));

    slides[index].classList.add("active");
    dots[index].classList.add("active");
    currentSlide = index;
}

function startSlider() {
    stopSlider();
    sliderTimer = setInterval(() => showSlide(currentSlide + 1), 4000);
}

function stopSlider() {
    clearInterval(sliderTimer);
    sliderTimer = null;
}

slider.addEventListener("mouseenter", stopSlider);
slider.addEventListener("mouseleave", startSlider);

buildSlider();
showSlide(0);
startSlider();