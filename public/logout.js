const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click",async()=>{

    try {
        const response = await fetch("http://127.0.0.1:5000/logout",{
            method: "POST",
            credentials: "include"
        })

        const result = await response.json()

        if(response.ok){
            alert(result.message)
            window.location.href = "login.html" 
        }else{
            alert(result.message)
        }
    } catch (error) {
        console.error(error.message)
        
    }
})