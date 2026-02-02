import express from "express";
import { random } from "./utils";
import { userMiddleware } from "./middleware";

import jwt from "jsonwebtoken";
import { ContentModel, UserModel, LinkModel } from "./db";
import { JWT_PASSWORD } from "./config";
import cors from "cors";
import mongoose from "mongoose";
const PORT = process.env.PORT || 5000;

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:5173", "https://link-hive-fe.vercel.app/signup"], // Add Netlify frontend
    methods: "GET,POST,PUT,DELETE",
    allowedHeaders: ["Content-Type", "Authorization"], // allow needed headers
    credentials: true,
  })
);
app.post("/api/v1/signup", async (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  try {
    await UserModel.create({
      username: username,
      password: password,
    });

    res.json({
      message: "User signed up",
    });
  } catch (e) {
    res.status(411).json({
      message: "User Already exists ",
    });
  }
});
app.post("/api/v1/signin", async (req, res) => {
  const username = req.body.username;
  const password = req.body.password;
  const existingUser = await UserModel.findOne({
    username,
    password,
  });
  if (existingUser) {
    const token = jwt.sign(
      {
        id: existingUser._id,
      },
      JWT_PASSWORD
    );

    res.json({
      token,
    });
  } else {
    res.status(403).json({
      message: "Incorrect credentials",
    });
  }
});

app.post("/api/v1/content", userMiddleware, async (req, res) => {
  const link = req.body.link;
  const type = req.body.type;
  const discription = req.body.discription;
  await ContentModel.create({
    link,
    type,
    discription,

    title: req.body.title,
    userId: req.userId,
    tags: [],
  });

  res.json({
    message: "Content Added",
  });
});
app.get("/api/v1/content", userMiddleware, async (req, res) => {
  const userId = req.userId;
  const content = await ContentModel.find({
    userId: userId,
  }).populate("userId", "username");
  res.json({
    content,
  });
});

app.delete("/api/v1/content", userMiddleware, async (req, res) => {
  const userId = req.userId;

  const contentId = req.body.contentId;

  await ContentModel.findOneAndDelete({
    _id: contentId,
    userId,
  });

  console.log(contentId);
  console.log(userId);

  res.json({
    message: "Content Deleted",
  });
});

app.get("/api/v1/:id", userMiddleware, async (req, res) => {
  const userId = req.params.id;
  const userinfo = await UserModel.findById(userId);
  console.log(userId);

  res.json({ username: userinfo?.username });
});

app.get("/api/v1/content/:id", async (req, res) => {
  const contentId = req.params.id; // Extract the ID from the request params
  console.log("Fetching content for ID:", contentId);

  // Find the content by ID
  const content = await ContentModel.findById(contentId);
  console.log(content);

  // Respond with the description
  res.json({ discription: content?.discription });
});

app.post("/api/v1/brain/share", userMiddleware, async (req, res) => {
  const share = req.body.share;
  if (share) {
    const existingLink = await LinkModel.findOne({
      userId: req.userId,
    });
    if (existingLink) {
      res.json({
        hash: existingLink.hash,
      });
      return;
    }
    const hash = random(10);
    await LinkModel.create({
      userId: req.userId,
      hash: hash,
    });
    res.json({
      hash,
    });
  } else {
    await LinkModel.deleteOne({
      userId: req.userId,
    });
    res.json({
      message: "Link is succesfully removed",
    });
  }
});
app.get("/api/v1/brain/:sharelink", async (req, res) => {
  const hash = req.params.sharelink;

  const link = await LinkModel.findOne({
    hash,
  });
  if (!link) {
    res.status(411).json({
      message: "Sorry Incorrect Input",
    });
    return;
  }
  //UserId
  const content = await ContentModel.find({
    userId: link.userId,
  });
  console.log(link);
  const user = await UserModel.findOne({
    _id: link.userId,
  });
  if (!user) {
    res.status(411).json({
      message: "user not found , error should ideally not happen ",
    });
    return;
  }
  res.json({
    username: user.username,
    content: content,
  });
});
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
//app.listen(3000);
