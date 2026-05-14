process.stdin.setEncoding("utf8");
const args = process.argv; 
const express = require('express')
const bodyParser = require("body-parser");
const app = express();
const router = express.Router();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({
   path: path.resolve(__dirname, ".env"),
});

app.use(bodyParser.urlencoded({extended:false}));
app.set("view engine", "ejs");
app.set("views", path.resolve(__dirname, "templates"));

app.use(express.static(__dirname + '/public'));

const clickSchema = new mongoose.Schema({
    time: String,
    message: String
});

const Click =
    mongoose.models.click || mongoose.model("click", clickSchema);

// Route handler using router.route()
router
    .route("/")
    
    // GET request
    .get(async (req, res) => {
        await mongoose.connect(process.env.MONGO_CONNECTION_STRING);

        let clicks = await Click.find({});
        let count = clicks.length;
        
        let table = "";
        for (let i = clicks.length - 1; i >= 0; i--) {
            table += `<tr><td>${clicks[i].time}</td><td>${clicks[i].message}</td></tr>`;
        }

        await mongoose.disconnect();
        let response  = await fetch(`http://api.weatherstack.com/current?access_key=a16803ed9ff54b5181b734798f9c55ae&query=New%20York`)
        let weahter = await response.json()

        let variables = {
            port: args[2],
            Clicks: table,
            count: count,
            weahter:weahter.current.weather_descriptions
        }

        res.render("home", variables);
    })

    // POST request
    .post(async (req, res) => {
        await mongoose.connect(process.env.MONGO_CONNECTION_STRING);
        const { message } = req.body;


        await Click.create({
            time: new Date(),
            message: message
        });

        let clicks = await Click.find({});
        let count = clicks.length;

        let table = "";
        for (let i = clicks.length - 1; i >= 0; i--) {
            table += `<tr><td>${clicks[i].time}</td><td>${clicks[i].message}</td></tr>`;
        }

        await mongoose.disconnect();
        let response  = await fetch(`http://api.weatherstack.com/current?access_key=a16803ed9ff54b5181b734798f9c55ae&query=New%20York`);
        let weahter = await response.json()
        let variables = {
            port: args[2],
            Clicks: table,
            count: count,
            weahter:weahter.current.weather_descriptions
        }

        res.render("home", variables);
    });

// Use router
app.use("/", router);

app.listen(args[2]);
console.log("server running at http://localhost:"+args[2])
