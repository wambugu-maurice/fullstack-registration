const message = document.getElementById("message");
const totalUsers = document.getElementById("totalUsers");
const usersTable = document.getElementById("usersTable");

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

        data.users.forEach(user => {
            const tr = document.createElement("tr");

            [user.userName, user.userEmail].forEach(value => {
                const td = document.createElement("td");
                td.textContent = value;
                tr.appendChild(td);
            });

            message.textContent = ""

            usersTable.appendChild(tr);
        });
    } catch (error) {
        return message.textContent = error.message
        
    }
}
getUsers()
