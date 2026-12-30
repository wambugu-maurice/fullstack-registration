
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const database = require("./config/db");
const bcrypt = require("bcrypt");

const app = express();
app.use(cors())

// turn the json obj to js obj
app.use(express.json())
app.use(express.static("public"))

app.post("/users",async(req,res,next)=>{
    try {
        const { name, email, password } = req.body;

        if(!name.trim() || !email.trim() || !password.trim()){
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