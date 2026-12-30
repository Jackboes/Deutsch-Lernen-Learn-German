import express, { response } from "express";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import travelVocab from "./Vocabulary-Data-Level-One/resien.js";
import foodDrink from "./Vocabulary-Data-Level-One/food.js";
import shopping from "./Vocabulary-Data-Level-One/shop.js";
import transportCity from "./Vocabulary-Data-Level-One/transport.js";
import workProfessions from "./Vocabulary-Data-Level-One/work.js";
import schoolUni from "./Vocabulary-Data-Level-One/school.js";
import famRelation from "./Vocabulary-Data-Level-One/family.js";
import homeHold from "./Vocabulary-Data-Level-One/house.js";
import personalInfo from "./Vocabulary-Data-Level-One/personal.js";
import transportsCity from "./Vocabulary-Data-Level-Two/transportCity-level-two.js";
import Client from "pg";
import bcrypt from "bcrypt";
import session from "express-session";
import {Strategy} from "passport-local";
import { Strategy as GoogleStrategy  } from "passport-google-oauth20";
import { title } from "process";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import * as deepl from 'deepl-node';
import fs from "fs";
import path from "path";
import passport from "passport";




const __dirname = dirname(fileURLToPath(import.meta.url));

const deutLern = express();
const port = 3000;
const saltRounds = 3;

dotenv.config();
// Here .config() is used the read the content written in the file .env its Node.js way to read whats written 
// the file

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
    // Here process is used to access the value stored inside gemini_api_key variable and is extracted
});



deutLern.set("view engine", "ejs");
// Here view engine tell the express that I ma using ejs template and look into the views folder for the ejs files when the I use res.render()
deutLern.set("views", join(__dirname, "views"));

deutLern.use(express.urlencoded({ extended: true }));

deutLern.use(express.static(join(__dirname, "public")));

deutLern.use(express.json());

deutLern.use(session({
    secret: "LOGIN_CREDIT",
    resave:  false,
    saveUninitialized: true
})
);

deutLern.use(passport.initialize());
deutLern.use(passport.session());

deutLern.get('/login/google', passport.authenticate('google', 
    {scope: ['profile', 'email']}
));

deutLern.get('/auth/google/callback',
  passport.authenticate('google', {failureRedirect: '/login', failureMessage: true }),
    (req, res)=> {
    res.redirect('/index');
  });


deutLern.get("/index", async (req, res) => {
    

    if(!req.isAuthenticated()){
        return res.redirect("/login");
    }

    try {
        const result = await db.query("SELECT * FROM facts_germany");
        res.render("index",{title: "Deutsch Lernen", fact: result.rows, pageCss: "home.css", pageJs: "index.js", currentUser: req.user});
    } 
    catch (error) {
        console.error("Error fetching facts:", error);
        res.status(500).send("Error fetching facts");
    }
});

deutLern.get("/about", (req, res) => {
    res.render("about", { title: "About Us", pageCss: "about.css", pageJs: "about.js",currentUser: req.user}, (err, html) => {
        if (err) {
            console.error("EJS RENDER ERROR:", err);
            return res.status(500).send("<pre>" + err.stack + "</pre>");
        }
        res.send(html);
    });
});


deutLern.get("/sign-up",(req,res)=>{
    res.render("sign-up",{title: "Sign-Up", pageCss: "sign.css", pageJs: "sign-up.js"});
});


deutLern.post("/sign-up", async (req, res) => {
    try {
        const email = req.body.username;
        const password = req.body.password;

        const checkResult = await db.query(
            "SELECT * FROM users WHERE email = $1",
            [email]
        );

        if (checkResult.rows.length > 0) {
            return res.render("sign-up", {
                errorMessage: "Email already exists. Please use a different email."
            });
        } 
        else {
            const hash = await bcrypt.hash(password, saltRounds);

            const result = await db.query(
                "INSERT INTO users (email, password) VALUES ($1, $2)",
                [email, hash]
            );

            console.log(result);
            res.redirect("/login");
        }

    } catch (error) {
        console.error("Error during sign-up:", error);
        res.status(500).send("Error during sign-up");
    }
});


deutLern.get("/login",(req,res)=>{
    res.render("login",{title: "Login",pageCSS:"login.css",pageJs:"login.js"});
});

deutLern.post("/login",passport.authenticate("local",{
    successRedirect: "/index",
    failureRedirect: "/login",
    errorMessage: "Account does not exits. Try sign-up"
})   
);

deutLern.get("/logout",(req,res,next)=>{
    req.logOut((err) => {
        if(err){
            return next(err);
        }

        res.redirect("/login");
    });
});


passport.use(new Strategy( async function verify(username, password, cb){
    try {

                const checkResult = await db.query("SELECT * FROM users WHERE email = $1", [username]);
                if(checkResult.rows.length>0){
                    const user = checkResult.rows[0];
                    const storedHashedPassword = user.password;

                    bcrypt.compare(password, storedHashedPassword, (err, result) => {
                    if(err){
                        return cb(err);
                    }
                    else{
                        if(result){
                            return cb(null, user);
                        }
                        else{
                            return cb(null, false);
                        }
                    }
                    });
                }
                else{
                    return cb(null,false);
                }
        }
    catch (err) {
        return cb(err);
    }
    
})
);


passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "http://localhost:3000/auth/google/callback"

}, async function verify(accessToken, refreshToken, profile, cb) {

    try {
        const result = await db.query(
            'SELECT * FROM users WHERE google_id = $1',
            [profile.id]
        );

        const cred = result.rows[0];
        console.log(profile.photos);

        if (!cred) {

            const newUser = await db.query(
                'INSERT INTO users (email, google_id) VALUES ($1, $2) RETURNING *',
                [profile.emails[0].value, profile.id]
 
            );

            const id = newUser.rows[0].id;

            const user = {
                id: id,
                email: profile.emails[0].value,
                username: profile.displayName,
                photo: profile.photos[0].value 
            };

            return cb(null, user);
        }

        else {
             const user = {
                id: cred.id,
                email: cred.email,
                username: profile.displayName,
                photo: profile.photos[0].value 
            };

           return cb(null, user);
            
        }

       

    } catch (err) {
         console.log(err);
         return cb(err);
    }

}));


passport.serializeUser((user,cb)=>{
    return cb(null, user);
});

passport.deserializeUser((user,cb)=>{
    return cb(null,user);
});


// Folder where audio files will be saved
const outputFolder = path.join(
    process.cwd(),
    "public",
    "audio",
    "vocabulary",
    "A2-Level-Vocab",
    "Transport-City"
);

// Create the folder if it doesn't exist
fs.mkdirSync(outputFolder, { recursive: true });

// Convert German words into safe filenames
function createFileName(word) {
    return word
        .toLowerCase()
        .replace(/ä/g, "ae")
        .replace(/ö/g, "oe")
        .replace(/ü/g, "ue")
        .replace(/ß/g, "ss")
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");
}

// Generate audio for every word
for (const item of transportsCity) {
    const word = item.word;
    const fileName = `${createFileName(word)}.wav`;
    const filePath = path.join(outputFolder, fileName);

    // Skip files that already exist
    if (fs.existsSync(filePath)) {
        console.log(`Already exists: ${fileName}`);
        continue;
    }

    try {
        console.log(`Generating audio for: ${word}`);

        const response = await ai.models.generateContent({
            model: "gemini-3.8-flash-tts",
            contents: [{
                role: "user",
                parts: [{ text: word }]
            }],
            config: {
                responseModalities: ["AUDIO"],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: {
                            voiceName: "Kore",
                            
                        }
                    }
                }
            }
        });

        const audioData =
            response.candidates[0].content.parts[0].inlineData.data;

        const audioBuffer = Buffer.from(audioData, "base64");

        fs.writeFileSync(filePath, audioBuffer);

        console.log(`Saved: ${fileName}`);

        // Wait one second before requesting the next word
        await new Promise(resolve => setTimeout(resolve, 1000));

    } catch (error) {
        console.error(`Failed to generate: ${word}`, error.message);
    }
}

console.log("Audio generation finished.");




// console.log(result.text);


// Database connection setup using pg 
const { Pool } = Client;
const db = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST, 
    database: process.env.DB_NAME,  
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
});



db.query("SELECT NOW()", (err, res) => {
    if (err) {
        console.error("Database connection error:", err.stack);
    } else {
        console.log("Database connected:", res.rows[0]);
    }   
});



        // This is the vocabulary section and the cards which contain different topics vocabulary

deutLern.get("/vocabulary",(req,res)=>{
    res.render("vocabulary",{title:"Vocabulary",pageCss:"vocab.css",pageJs:"vocab.js",currentUser: req.user});
});


// #1 Personal Information Vocabulary
deutLern.get("/personalInfo",(req,res)=>{
    res.render("VocabularyCardContent/personalInfo",{vocabulary: personalInfo,title:"Personal Information", vocabJs: "personal.js", pageJs:"vocard.js",
        audioLevel:"A1-Level-Vocab", audioTopic: "Personal-Information"
    });
});

// #2 Family & Relationships Vocabulary
deutLern.get("/famRelation",(req,res)=>{
    res.render("VocabularyCardContent/famRelation",{vocabulary: famRelation,title:"Family & Relationships", vocabJs: "family.js", pageJs:"vocard.js"});
});

// #3 House & House Hold Vocabulary
deutLern.get("/houseHold",(req,res)=>{
    res.render("VocabularyCardContent/houseHold",{vocabulary: homeHold,title:"Home & Household", vocabJs: "house.js", pageJs:"vocard.js"});
});


// #4 Food and Drinks Vocabualary
    
deutLern.get("/food",(req,res)=>{
    res.render("VocabularyCardContent/food",{ vocabulary: foodDrink,title:"Food & Drinks Vocabulary", vocabJs: "food-drinks.js", pageJs:"vocard.js"});
   
});


// #5 Shopping & Clothes Card Data Logic
deutLern.get("/shopping",(req,res)=>{
    res.render("VocabularyCardContent/shopping",{ vocabulary: shopping,title:"Shopping & Clothes Vocabulary", vocabJs: "shop.js", pageJs:"vocard.js"});
});


// #6 Travel Vocabulary Card Data Logic
deutLern.get("/travel",(req,res)=>{
    res.render("VocabularyCardContent/travel",{ vocabulary: travelVocab,title:"Travel Vocabulary", vocabJs: "reisen.js", pageJs:"vocard.js"});
   
});


// #7 Transport & City
deutLern.get("/transport",(req,res)=>{
    res.render("VocabularyCardContent/transport",{ vocabulary: transportCity,title:"Transport & city Vocabulary", vocabJs: "transport.js", pageJs:"vocard.js"});
   
});
 
// #8 Work and Professions Vocabulary
deutLern.get("/workProf",(req,res)=>{
    res.render("VocabularyCardContent/workProf",{vocabulary: workProfessions,title:"Work & Professions Vocabulary", vocabJs: "work.js", pageJs:"vocard.js"});
});

// #9 School & university Vocabulary
deutLern.get("/schoolUni",(req,res)=>{
    res.render("VocabularyCardContent/schoolUni",{vocabulary: schoolUni,title:"School & University Vocabulary", vocabJs: "school.js", pageJs:"vocard.js"});
});






                // A2 Level Vocabulary
deutLern.get("/vocabulary/a2",(req,res)=>{
    res.render("A2Level",{currentUser: req.user});
});

// #1 Personal Information
deutLern.get("/personalInfo-a2",async (req,res)=>{

    try {
        const result = await db.query("SELECT * FROM a2_vocabulary WHERE topic_id = 1");
         res.render("VocabularyCardLevelTwo/personalInfo",
            {vocabulary: result.rows, title: "Personal Information",vocabJs: "personalInfo-level-two.js",pageJs: "vocard.js",
            audioLevel:"A2-Level-Vocab", audioTopic: "Personal-Information"
            }
    );
        
    }
    catch (error) {

        console.error(error);
        res.status(500).send("Error fetching vocabulary");

    }
});

// #2 Family & Relationships
deutLern.get("/familyRelations-a2",async (req,res)=>{

    try {
        const result = await db.query("SELECT * FROM a2_vocabulary WHERE topic_id = 2");
         res.render("VocabularyCardLevelTwo/familyRelation",
            {vocabulary: result.rows, title: "Family & Relationships",vocabJs: "familyRelation-level-two.js",pageJs: "vocard.js",
            audioLevel:"A2-Level-Vocab", audioTopic: "Family-Relationships"
            }
        );
        
    }
    catch (error) {

        console.error(error);
        res.status(500).send("Error fetching vocabulary");

    }
});

       

// #3 House & Household
deutLern.get("/houseHold-a2", async (req,res)=>{

    try {
        const result = await db.query("SELECT * FROM a2_vocabulary WHERE topic_id = 3");
        res.render("VocabularyCardLevelTwo/houseHold",
            {vocabulary: result.rows, title:"House & Household",vocabJs:"houseHold-level-two.js",pageJs:"vocard.js",
            audioLevel:"A2-Level-Vocab", audioTopic: "House-Hold"
            }
        );
    }
    catch (error) {
        console.error(error);
        res.status(500).send("Error fetching vocabulary");
    }
});


// #4 Food & Drinks
deutLern.get("/foodDrinks-a2", async (req,res)=>{

    try {
        const result = await db.query("SELECT * FROM a2_vocabulary WHERE topic_id = 4");
         res.render("VocabularyCardLevelTwo/foodDrinks",
        {vocabulary:result.rows, title:"Food & Drinks",vocabJs:"foodDrinks-level-two.js",pageJs:"vocard.js",
            audioLevel:"A2-Level-Vocab", audioTopic: "Food-Drinks"
        }
    );
    }

    catch (error) {
        console.error(error);
        res.status(500).send("Error fetching vocabulary");
    } 
});


// #5 Shopping
deutLern.get("/shoppingClothes-a2",async(req,res)=>{
    try {
        const result = await db.query("SELECT * FROM a2_vocabulary WHERE topic_id = 5");
        res.render("VocabularyCardLevelTwo/shopping",
            {vocabulary: result.rows, title:"Shopping & Clothes",vocabJs:"shopping-level-two.js",pageJs:"vocard.js",
            audioLevel:"A2-Level-Vocab", audioTopic: "Shopping-Clothes"
            }
        );
    }
    catch (error) {
        console.error(error);
        res.status(500).send("Error fetching vocabulary");
    }

});



// #6 Travel Vaccation
deutLern.get("/travelVaccation-a2",async(req,res)=>{
    try {
        const result = await db.query("SELECT * FROM a2_vocabulary WHERE topic_id = 6");
         res.render("VocabularyCardLevelTwo/travel",
        {vocabulary:result.rows, title:"Travel & Vaccaction",vocabJs:"travelVacc-level-two.js",pageJs:"vocard.js",
            audioLevel:"A2-Level-Vocab", audioTopic: "Travel-Holidays"
        }
    );
    }
    catch (error) {
        console.error(error);
        res.status(500).send("Error fetching vocabulary");
    }
   
});


// #7 Transport & City
deutLern.get("/transportCity-a2", async(req,res)=>{
    try{
        const result = await db.query("SELECT * FROM a2_vocabulary WHERE topic_id = 7");
        res.render("VocabularyCardLevelTwo/transportCity",
        {vocabulary:result.rows, title:"Transport & City",vocabJs:"transportCity-level-two.js",pageJs:"vocard.js",
             audioLevel:"A2-Level-Vocab", audioTopic: "Transport-City"
        }
    );
    }

    catch (error) {
        console.error(error);
        res.status(500).send("Error fetching vocabulary");
    }
    
});

// #8 Work & Professions
deutLern.get("/workProfessions-a2",(req,res)=>{
    res.render("VocabularyCardLevelTwo/workProfessions",
        {vocabulary:workProfessions, title:"Work & Professions",vocabJs:"workProfessions-level-two.js",pageJs:"vocard.js"}
    );
});

// #9 School & University
deutLern.get("/schoolUniversity-a2",(req,res)=>{
    res.render("VocabularyCardLevelTwo/schoolUniversity",
        {vocabulary:schoolUni, title:"School & University",vocabJs:"schoolUni-level-two.js",pageJs:"vocard.js"}
    );
});


deutLern.get("/A2-Level-Flashcards",(req,res)=>{
    res.render("flashcards-A2-level",{title:"A2 Level Flashcards",pageCss:"flashcards-a2-level.css",pageJs:"flashcards-a2-level.js",currentUser: req.user});
});

deutLern.get("/vocabulary-image/:id", async (req, res) => {
    try {

        const result = await db.query(
            `SELECT image_data, image_type
             FROM a2_vocabulary
             WHERE vocabulary_id = $1`,
            [req.params.id]
        );

        if (result.rows.length === 0 || !result.rows[0].image_data) {
            return res.status(404).send("Image not found");
        }

        const image = result.rows[0];   

        res.setHeader("Content-Type", image.image_type);
        // setHeader simply tells teh browser which type of image this is, png,svg or jpeg etc.

        res.send(image.image_data);
        // send() actually sends the image to the browser and then the broswer displays the image.

    } catch (err) {
        console.error(err);
        res.status(500).send("Unable to retrieve image");
    }
});



// Translation API

const authKey = process.env.DEEPL_KEY;
const deeplClient = new deepl.DeepLClient(authKey);




deutLern.get("/translator",(req,res)=>{
     if(!req.isAuthenticated()){
        return res.redirect("/login");
    }
    res.render("translator",{title:"Translator",pageCss:"translator.css",pageJs:"translator.js",currentUser: req.user});
});

deutLern.post("/translator", async(req,res)=>{
    const source = req.body.text;
    const targetLanguage = req.body.targetLanguage;


    const result = await db.query('SELECT english_text FROM common_translations WHERE german_text = $1',[source]);

    if(result.rows.length > 0){
        res.json({
            translation: result.rows[0].english_text
        });
    }

    else{
        console.log("API calling now")
        const translationResult = await deeplClient.translateText(source, null, targetLanguage === "EN" ? "en-GB" : "de-DE");

         console.log("DeepL API response received!");

        res.json({
        translation: translationResult.text
        });

    }
    
});



deutLern.listen(port, () => {
    console.log(`Server is running on ${port}`);
});
