const message = document.getElementById("message");
const totalUsers = document.getElementById("totalUsers");
const usersTable = document.getElementById("usersTable");
const logged = document.getElementById("logged")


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
       logged.textContent = `${data.loggedUser.userName} | ${data.loggedUser.userRole}`

        for (const user of data.users) {
            const tr = document.createElement("tr");

            const nameTd = document.createElement("td");
            nameTd.textContent = user.userName;

            const emailTd = document.createElement("td");
            emailTd.textContent = user.userEmail;

            const roleTd = document.createElement("td")
            roleTd.textContent = user.userRole

            tr.appendChild(nameTd);
            tr.appendChild(emailTd);
            tr.appendChild(roleTd)
            usersTable.appendChild(tr);
        }

        
    } catch (error) {
        return message.textContent = error.message
        
    }
}
getUsers()
