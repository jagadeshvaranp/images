import express from "express";
import cors from "cors";
import multer from "multer";
import dotenv from "dotenv";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import crypto from "crypto";

dotenv.config();
const app = express();
app.use(cors());
const upload = multer({ storage: multer.memoryStorage() });

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,

  },
});

app.post("/upload", upload.single("image"), async (req, res) => {
  console.log("mea");
  
  try {
    const file = req.file;
    const fileName = crypto.randomBytes(16).toString("hex") + "-" + file.originalname;

    const params = {
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: fileName,
      Body: file.buffer,
      ContentType: file.mimetype,
    };
    console.log(params);

    await s3.send(new PutObjectCommand(params));
    const imageUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;

    res.json({ imageUrl });
  } catch (err) {
    //console.error(err);
    res.status(500).send("Error uploading file");
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));
