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
