const loginForm = document.getElementById("loginForm")
const message = document.getElementById("message")

loginForm.addEventListener("submit",async(event)=>{
    event.preventDefault()

    const loginData = {
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value
    }

    try {
        const response = await fetch("http://127.0.0.1:5000/login",{
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type":"application/json"
            },
            body: JSON.stringify(loginData)
        });

        const data = await response.json()

        if(!response.ok){
            throw new Error(data.message)
        }

        window.location.href = "users.html"

        
    } catch (error) {
        message.textContent = error.message
    }
})