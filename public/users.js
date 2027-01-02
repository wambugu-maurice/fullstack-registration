const message = document.getElementById("message");
const totalUsers = document.getElementById("totalUsers");
const usersTable = document.getElementById("usersTable");
const loggedUser = document.getElementById("loggedUser")


async function checkAuth() {
    try {
        const response = await fetch("http://127.0.0.1:5000/auth/status",{
            credentials: "include"
        })
        if(!response.ok){
            window.location.href = "login.html";
            return
        }
        const result = await response.json()    
    } catch (error) {
        console.error("Authenticated faild",error)
        window.location.href = "login.html";  
    }
    
}

checkAuth()

async function getUsers(){
    try {
        const response = await fetch("http://127.0.0.1:5000/users",{
            method: "GET",
            credentials: "include"
        })
        const data = await response.json();
        if(!response.ok){
            return response.status(401).json({
                message: data.message
            })
        }
        totalUsers.textContent = data.totalUsers;

        usersTable.innerHTML = ""; 
        

       message.textContent = "";

        for (const user of data.users) {
            const tr = document.createElement("tr");

            const nameTd = document.createElement("td");
            nameTd.textContent = user.userName;

            const emailTd = document.createElement("td");
            emailTd.textContent = user.userEmail;

            tr.appendChild(nameTd);
            tr.appendChild(emailTd);

            loggedUser.textContent = user.loggedUser.name

            usersTable.appendChild(tr);
        }
    } catch (error) {
        return message.textContent = error.message
        
    }
}
getUsers()
