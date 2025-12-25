require("dotenv").config();
const express = require("express");
const multer = require("multer");
const mongoose = require("mongoose");
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const Image = require("./models/Image");

const app = express();
app.use(express.json());

// MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error(err));

// Multer (memory storage)
const upload = multer({ storage: multer.memoryStorage() });

// R2 Client
const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY,
    secretAccessKey: process.env.R2_SECRET_KEY
  }
});

/*
// ✅ Upload Image API
app.post("/upload", upload.single("image"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ message: "No file uploaded" });

    const fileName = `${Date.now()}-${file.originalname}`;

    await s3.send(new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: fileName,
      Body: file.buffer,
      ContentType: file.mimetype
    }));

    const imageUrl = `${process.env.R2_PUBLIC_URL}/${fileName}`;

    const image = await Image.create({ url: imageUrl });

    res.json({
      message: "Image uploaded successfully",
      url: image.url
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get All Images API
app.get("/images", async (req, res) => {
  const images = await Image.find().sort({ createdAt: -1 });
  res.json(images);
});

*/

app.post("/upload", upload.array("images", 3), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No files uploaded" });
    }

    const imageUrls = [];

    for (const file of req.files) {
      const fileName = `${Date.now()}-${file.originalname}`;

      await s3.send(new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: fileName,
        Body: file.buffer,
        ContentType: file.mimetype
      }));

      const imageUrl = `${process.env.R2_PUBLIC_URL}/${fileName}`;
      imageUrls.push(imageUrl);
    }

    const imageDoc = await Image.create({
      urls: imageUrls
    });

    res.json({
      message: "Images uploaded successfully",
      images: imageDoc
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/images", async (req, res) => {
  const images = await Image.find().sort({ createdAt: -1 });
  res.json(images);
});



// Server
app.listen(process.env.PORT, () =>
  console.log(`Server running on port ${process.env.PORT}`)
);
