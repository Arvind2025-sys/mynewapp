let accountingData = [];

const tableBody = document.getElementById("company-rows");
const modal = document.getElementById("company-modal");
const loginModal = document.getElementById("login-modal");
const totalBooksBadge = document.getElementById("total-books");

// 1. सर्वर से डेटा लोड करने का फंक्शन
async function fetchCompanies() {
    try {
        const response = await fetch('/api/companies');
        accountingData = await response.json();
        renderTable();
    } catch (error) {
        console.error("डेटा लोड करने में समस्या:", error);
    }
}

// 2. सर्वर पर डेटा सेव करने का फंक्शन
async function saveCompaniesToServer() {
    try {
        const response = await fetch('/api/companies', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(accountingData)
        });
        const result = await response.json();
        if (!result.success) {
            console.error("सर्ver एरर:", result.error);
        }
    } catch (error) {
        console.error("डेटा सेव करने में समस्या:", error);
    }
}

// 3. टेबल को स्क्रीन पर दिखाने का फंक्शन
function renderTable() {
    if (!tableBody) return;
    tableBody.innerHTML = "";
    
    if (!accountingData || accountingData.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#94a3b8; padding:20px;">कोई कंपनी नहीं है। कृपया 'Add Company' पर क्लिक करें।</td></tr>`;
        if (totalBooksBadge) totalBooksBadge.innerText = `E: drive has 0 sets of books`;
        return;
    }

    accountingData.forEach((item, index) => {
        const row = document.createElement("tr");
        if(item.active) row.classList.add("row-active");

        row.innerHTML = `
            <td><strong>${item.name}</strong></td>
            <td>${item.period}</td>
            <td>${item.type}</td>
            <td><code>${item.code}</code></td>
        `;

        // सिंगल क्लिक: कंपनी सिलेक्ट करना
        row.addEventListener("click", () => {
            document.querySelectorAll("tr").forEach(r => r.classList.remove("row-active"));
            row.classList.add("row-active");
            accountingData.forEach(d => d.active = false);
            accountingData[index].active = true;
            saveCompaniesToServer(); 
        });

        // डबल क्लिक: सीधे लॉगिन स्क्रीन खोलना (NEW)
        row.addEventListener("dblclick", () => {
            openLoginModal(item);
        });

        tableBody.appendChild(row);
    });
    
    if (totalBooksBadge) {
        totalBooksBadge.innerText = `E: drive has ${accountingData.length} sets of books`;
    }
}

// लॉगिन विंडो खोलने का फंक्शन (NEW)
function openLoginModal(company) {
    if (!loginModal) return;
    document.getElementById("login-comp-name").innerText = company.name;
    document.getElementById("login-comp-code").innerText = `Code: ${company.code} | Period: ${company.period}`;
    document.getElementById("login-username").value = "";
    document.getElementById("login-password").value = "";
    loginModal.classList.add("active");
}

function formatDate(dateString) {
    if(!dateString) return "..";
    const parts = dateString.split("-");
    if(parts.length === 3) {
        return `${parts[2]}.${parts[1]}.${parts[0]}`;
    }
    return dateString;
}

// 5. सारे इवेंट्स चालू करना
document.addEventListener("DOMContentLoaded", () => {
    fetchCompanies();

    // Add Company पॉप-अप खोलना
    const addBtn = document.getElementById("add-company-btn");
    if (addBtn) {
        addBtn.addEventListener("click", () => {
            if (modal) {
                modal.classList.add("active");
                const nameInput = document.getElementById("modal-name");
                if (nameInput) nameInput.focus();
            }
        });
    }

    // Add Company पॉप-अप बंद करना
    const cancelBtn = document.getElementById("modal-cancel");
    if (cancelBtn) {
        cancelBtn.addEventListener("click", () => {
            if (modal) modal.classList.remove("active");
        });
    }

    // Ok बटन दबाकर नई कंपनी जोड़ना
    const okBtn = document.getElementById("modal-ok");
    if (okBtn) {
        okBtn.addEventListener("click", async () => {
            const nameInput = document.getElementById("modal-name");
            const startInput = document.getElementById("modal-start");
            const endInput = document.getElementById("modal-end");

            if (!nameInput || !nameInput.value.trim()) {
                alert("कृपया कंपनी का नाम दर्ज करें!");
                return;
            }

            const nameValue = nameInput.value.trim().toUpperCase();
            const startValue = startInput ? startInput.value : "";
            const endValue = endInput ? endInput.value : "";

            let newCode = "0001";
            if (accountingData && accountingData.length > 0) {
                const lastCode = parseInt(accountingData[accountingData.length - 1]?.code || "0000");
                newCode = String(lastCode + 1).padStart(4, '0');
            }

            const newCompany = {
                name: nameValue,
                period: `${formatDate(startValue)} - ${formatDate(endValue)}`,
                type: "1 FY",
                code: newCode,
                active: true
            };

            accountingData.forEach(d => d.active = false);
            accountingData.push(newCompany);
            
            renderTable();
            await saveCompaniesToServer();

            nameInput.value = "";
            if (modal) modal.classList.remove("active");
        });
    }

    // --- LOGIN MODAL EVENTS (NEW) ---
    
    // मेन हरे बटन से लॉगिन खोलना
    const mainLoginBtn = document.getElementById("main-login-btn");
    if (mainLoginBtn) {
        mainLoginBtn.addEventListener("click", () => {
            const activeCompany = accountingData.find(d => d.active);
            if (activeCompany) {
                openLoginModal(activeCompany);
            } else {
                alert("कृपया पहले लिस्ट से एक कंपनी सिलेक्ट करें!");
            }
        });
    }

    // लॉगिन विंडो बंद करना
    const loginCancelBtn = document.getElementById("login-cancel");
    if (loginCancelBtn) {
        loginCancelBtn.addEventListener("click", () => {
            if (loginModal) loginModal.classList.remove("active");
        });
    }

    // लॉगिन सबमिट और आईडी पासवर्ड वेरिफिकेशन
    const loginSubmitBtn = document.getElementById("login-submit");
    if (loginSubmitBtn) {
        loginSubmitBtn.addEventListener("click", () => {
            const user = document.getElementById("login-username").value.trim();
            const pass = document.getElementById("login-password").value.trim();

            // यहाँ हमने डिफ़ॉल्ट आईडी: admin और पासवर्ड: 1234 रखा है
            if (user === "admin" && pass === "1234") {
                const activeCompany = accountingData.find(d => d.active);
                alert(`सफलतापूर्वक लॉगिन! यूज़र 'admin' ने "${activeCompany.name}" में प्रवेश किया।`);
                if (loginModal) loginModal.classList.remove("active");
                
                // यहाँ आगे हम वाउचर एंट्री या मुख्य गेटवे स्क्रीन खोलेंगे
            } else {
                alert("गलत यूज़र नेम या पासवर्ड! (सही क्रेडेंशियल: admin / 1234)");
            }
        });
    }

    // Delete Company बटन
    const deleteBtn = document.getElementById("delete-company-btn");
    if (deleteBtn) {
        deleteBtn.addEventListener("click", async () => {
            if (!accountingData || accountingData.length === 0) {
                alert("डिलीट करने के लिए कोई कंपनी नहीं है!");
                return;
            }
            
            const activeIndex = accountingData.findIndex(d => d.active);
            if(activeIndex !== -1) {
                if(confirm(`क्या आप "${accountingData[activeIndex].name}" को हटाना चाहते हैं?`)) {
                    accountingData.splice(activeIndex, 1);
                    if(accountingData.length > 0) accountingData[accountingData.length - 1].active = true;
                    
                    renderTable();
                    await saveCompaniesToServer(); 
                }
            } else {
                alert("कृपया पहले लिस्ट से कोई कंपनी सिलेक्ट करें!");
            }
        });
    }

    // एग्जिट बटन
    const exitBtn = document.getElementById("exit-btn");
    if (exitBtn) {
        exitBtn.addEventListener("click", () => {
            if(confirm("Exit System?")) window.close();
        });
    }
});
