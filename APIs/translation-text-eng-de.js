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
      // This line simply says that if the language is english then transalte to german and vice versa

        console.log("DeepL API response received!");

        res.json({
        translation: translationResult.text
        });

    }

});
