const message = document.getElementById("message");
const userForm = document.getElementById("registerForm")

// send the user data to the server
userForm.addEventListener("submit",async(event)=>{
    event.preventDefault();

    // user info from the form
    const userData = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        password: document.getElementById("password").value,
    }

    try {
        // send the data to the /user endpoint
        const response = await fetch("http://127.0.0.1:5000/register",{
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            // send the data as json
            body: JSON.stringify(userData)
        })

        // get the response from the server
        const data = await response.json()

        if(!response.ok){
            throw new Error(data.message)
        }

        message.textContent = data.message;
        userForm.reset();

    } catch (error) {
        message.textContent = error.message
        
    }
})

