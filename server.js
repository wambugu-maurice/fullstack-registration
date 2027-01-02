
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const database = require("./config/db");
const bcrypt = require("bcrypt");
const session = require("express-session");

const app = express();

// configures the browser to accept a request from a different orgin
app.use(cors({
    origin: "http://127.0.0.1:5500",
    credentials: true
}));

// turn the json obj to js obj
app.use(express.json())
app.use(express.static("public"))

// session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60
    }
}))

// authentication middleware
function isAuthenticated(req,res,next){
    if(!req.session.userId){
        return res.status(401).json({
            message: "Please login first"
        })
    }
    next()
}

function roleAuthorization(role){
    return(req,res,next) =>{
        if(req.session.role !== role){
        return res.status(403).json({
            message: "Access denied"
        })
    }
    next()
    }
}

app.get("/auth/status",async(req,res)=>{
    if(!req.session.userId){
        return res.status(401).json({
            message: "Not authenticated",
            authenticated: false
        })
    }

    res.status(200).json({
        authenticated: true,
        userId: req.session.userId
    })
   
})

app.get("/admin",isAuthenticated,roleAuthorization("Admin"),async(req,res)=>{
    res.status(200).json({
        message: "ACCESS GRANTED"
    })
})

app.get("/users",isAuthenticated,async(req,res,next)=>{
    try {
        const [result] = await database.query("SELECT * FROM users");
        const [totalRecords] = await database.execute("SELECT COUNT(*) AS total FROM users")
        
        const totalUsers = totalRecords[0].total;
        const users = result.map((user)=>({
            userName: user.name,
            userEmail: user.email,
            userRole: user.role
        }))

        const loggedUser = {
            userName: req.session.name,
            userRole: req.session.role,
            userEmal: req.session.email
        }

        res.status(200).json(
            {users,totalUsers,loggedUser})
            
        } catch (error) {
            return next(error)
            
        }
    })
    
app.post("/register",async(req,res,next)=>{
        try {
            const { name, email, password } = req.body;
    
            if(!name.trim() || !email.trim() || !password){
                res.status(400).json({
                    message: "All fields are required"
                })
            }
    
            const hashedPassword = await bcrypt.hash(password, 12);
            const sql = `INSERT INTO users(name,email,password) Values(?,?,?)`;
    
            const[result] = await database.execute(sql,[
                name.trim(),
                email.trim(),
                hashedPassword
            ])
    
            res.status(201).json({
                message:"Üser registered succesfully",
                userId: result.insertId 
            })
            
        } catch (error) {
    
            if(error.code === "ER_DUP_ENTRY"){
                res.status(400).json({
                    message: "Email already exits"
                })
                
            }
            return next(next)
            
        }
    })
app.post("/login",async(req,res,next)=>{
    try {
        const{ email, password} = req.body;
        if(!email.trim() || !password){
            res.status(400).json({
                message: "All fields are required"
            })
        }

        const sql = 'SELECT * FROM users WHERE email = ?'
        const [result] = await database.query(sql,[email.trim()])

        if(result.length === 0){
            res.status(401).json({
                message: "invalid email or password"
            })
        }

        const user = result[0]

        const isPasswordValid = await bcrypt.compare(password,user.password)

        if(!isPasswordValid){
            res.status(401).json({
                message: "Invalid email or password"
            })
        }

        req.session.userId = user.id;
        req.session.role = user.role;
        req.session.email = user.email;
        req.session.name = user.name;


        res.status(200).json({
            message: "Login successful!",
        });
        
    } catch (error) {
        console.error(error.message)
        return next(error)
        
        
    }
})


app.post("/logout",async(req,res,next)=>{
    try {

       if(!req.session?.userId){
        return res.status(401).json({
            message: "No active session"
        })
       }

       await new Promise((resolve,reject)=>{
        req.session.destroy((error)=>{
            if(error){
                return reject(error)
            };
            resolve()
        });

        res.clearCookie("connect.sid");
        res.status(200).json({
            message: "Logout successfull"
        })
       })
        
    } catch (error) {
        return next(error)
        
    }
})


app.use((err,req,res,next)=>{
    
    console.error(err);

    res.status(err.statusCode || 500).json({
        message: err.message || "Internal server error"
    })
})


app.use((req,res,next)=>{
    res.status(404).json({
        message: "ROUTE NOT FOUND"
    })
})


const PORT = process.env.PORT || 5000;
app.listen(PORT,()=>{
    console.log(`Listening on port ${PORT}`)
})