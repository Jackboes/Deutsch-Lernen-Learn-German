// Simply has the code for storing all the images to the database instead of local image storage  

import fs from "fs/promises"; 
// This actually converts the teh image file path into binary data
import path from "path";
import db from "./db.js";

function getImageType(filePath){
        const ext = path.extname(filePath).toLowerCase();

        const types = {
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".png": "image/png",
        ".webp": "image/webp",
        ".gif": "image/gif",
        ".svg": "image/svg+xml"
        };

        return types[ext] || "application/octet-stream";
}

async function migrateImageToDb() {
    try{
        const result = await db.query("SELECT vocabulary_id, image FROM a2_vocabulary WHERE image IS NOT NULL");

        for(const vocabulary of result.rows){
            const imagePath = path.resolve(process.cwd(), vocabulary.image);

            const imageBuffer = await fs.readFile(imagePath);
                // Here fs.readFile is actually responsible for converting the image into binary data
                // And gets stored in the buffer, here called imageBuffer

            await db.query(
                `UPDATE a2_vocabulary
                 SET image_data = $1, image_type = $2
                 WHERE vocabulary_id = $3`,
                [
                    imageBuffer,
                    getImageType(imagePath),
                    vocabulary.vocabulary_id
                ]
            );
        }
        console.log("All images migrated successfully!");
    }

    catch (error) {
        console.error("Image migration failed:", error);

    } finally {
        await db.end();
    }
}

migrateImageToDb();
