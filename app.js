const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");

const User = require("./models/User");
const Job = require("./models/Job");
const Application = require("./models/Application");

const app = express();

mongoose.connect("mongodb://127.0.0.1:27017/jobportal")
.then(() => {
    console.log("MongoDB Connected");
})
.catch((err) => {
    console.log(err);
});

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

app.get("/", (req, res) => {
    res.redirect("/jobs");
});

app.get("/jobs/new", (req, res) => {
    res.render("jobs/new");
});

app.post("/jobs", async (req, res) => {
    try {
        const newJob = new Job(req.body);

        await newJob.save();

        res.redirect("/jobs");
    } catch (err) {
        console.log(err);
        res.send("Error creating job");
    }
});

app.get("/jobs", async (req, res) => {
    try {
        const jobs = await Job.find({});
        res.render("jobs/index", { jobs });
    } catch (err) {
        console.log(err);
    }
});

app.get("/jobs/:id", async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.send("Job not found");
        }

        res.render("jobs/show", { job });
    } catch (err) {
        console.log(err);
    }
});

app.get("/jobs/:id/edit", async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        res.render("jobs/edit", { job });
    } catch (err) {
        console.log(err);
    }
});

app.put("/jobs/:id", async (req, res) => {
    try {
        await Job.findByIdAndUpdate(
            req.params.id,
            req.body,
            { runValidators: true }
        );

        res.redirect(`/jobs/${req.params.id}`);
    } catch (err) {
        console.log(err);
    }
});

app.delete("/jobs/:id", async (req, res) => {
    try {
        await Job.findByIdAndDelete(req.params.id);
        res.redirect("/jobs");
    } catch (err) {
        console.log(err);
    }
});

app.post("/jobs/:id/apply", async (req, res) => {
    try {
        const application = new Application({
            applicantName: req.body.applicantName,
            email: req.body.email,
            jobId: req.params.id
        });

        await application.save();
        res.redirect("/jobs");
    } catch (err) {
        console.log(err);
    }
});

app.get("/applications", async (req, res) => {
    try {
        const applications = await Application.find({});
        res.render("applications/index", { applications });
    } catch (err) {
        console.log(err);
    }
});

app.listen(8080, () => {
    console.log("Server Running on Port 8080");
});