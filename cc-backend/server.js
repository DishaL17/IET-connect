require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const Item = require("./models/Item");
const User = require("./models/user");
const Club = require("./models/club");
const Announcement = require("./models/Announcement");
const bcrypt = require("bcrypt");
const Message = require("./models/message");
const Feedback = require("./models/Feedback");
const Review = require("./models/Review");
const jwt = require("jsonwebtoken");

const app = express();
const http = require("http");
const { Server } = require("socket.io");
const server = http.createServer(app);
const allowedOrigins = [
  "https://iet-connect-dun.vercel.app",
  "http://127.0.0.1:5500",
  "http://localhost:5500",
  "http://localhost:5173",
  "http://127.0.0.1:5173"
];

function corsOriginCheck(origin, callback) {
  if (!origin) return callback(null, true);
  if (
    allowedOrigins.includes(origin) ||
    origin.endsWith(".vercel.app") ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  ) {
    callback(null, true);
  } else {
    callback(new Error("Not allowed by CORS"));
  }
}

const io = new Server(server, {
  cors: {
    origin: corsOriginCheck,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  }
});

console.log(process.env.MONGO_URI);
connectDB();

// Maps userId (string) -> Set of active socket IDs
const activeUsers = new Map();

function getOnlineUserIds() {
  return Array.from(activeUsers.keys());
}

function removeSocketFromUser(socket, uid) {
  if (!uid) return;
  socket.leave(uid);
  if (activeUsers.has(uid)) {
    const sockets = activeUsers.get(uid);
    sockets.delete(socket.id);
    if (sockets.size === 0) {
      activeUsers.delete(uid);
      io.emit("onlineUsers", getOnlineUserIds());
    }
  }
}

io.use((socket, next) => {
  const token = socket.handshake?.auth?.token;
  if (token) {
    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "cc_jwt_secret_key_2026"
      );
      socket.authenticatedUserId = String(decoded._id);
    } catch (err) {
      return next(new Error("Invalid socket authentication token"));
    }
  }
  next();
});

io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  if (socket.authenticatedUserId) {
    const uid = socket.authenticatedUserId;
    socket.userId = uid;
    socket.join(uid);
    if (!activeUsers.has(uid)) {
      activeUsers.set(uid, new Set());
    }
    activeUsers.get(uid).add(socket.id);
    io.emit("onlineUsers", getOnlineUserIds());
  }

  socket.on("register", (userId) => {
    const uid = socket.authenticatedUserId || (userId ? String(userId) : "");
    if (!uid) return;

    if (socket.userId && socket.userId !== uid) {
      removeSocketFromUser(socket, socket.userId);
    }

    socket.userId = uid;
    socket.join(uid);

    if (!activeUsers.has(uid)) {
      activeUsers.set(uid, new Set());
    }
    activeUsers.get(uid).add(socket.id);
    console.log(`User registered: userId ${uid} (sockets: ${activeUsers.get(uid).size})`);

    io.emit("onlineUsers", getOnlineUserIds());
  });

  socket.on("unregister", () => {
    if (socket.userId) {
      removeSocketFromUser(socket, socket.userId);
      socket.userId = null;
    }
  });

  socket.on("getOnlineUsers", () => {
    socket.emit("onlineUsers", getOnlineUserIds());
  });

  socket.on("sendMessage", async (data, ack) => {
    try {
      const senderId = socket.authenticatedUserId || socket.userId || (data?.senderId ? String(data.senderId) : "");
      const receiverId = data?.receiverId ? String(data.receiverId) : "";
      const text = typeof (data?.text ?? data?.message) === "string"
        ? (data.text ?? data.message).trim()
        : "";

      if (!senderId || !receiverId || !text) {
        if (typeof ack === "function") ack({ ok: false, error: "senderId, receiverId, and text are required." });
        return;
      }

      if (senderId === receiverId) {
        if (typeof ack === "function") ack({ ok: false, error: "Cannot send messages to yourself." });
        return;
      }

      const savedMessage = await Message.create({
        senderId,
        receiverId,
        text
      });

      io.to(senderId).emit("messageSent", savedMessage);
      io.to(receiverId).emit("receiveMessage", savedMessage);

      if (typeof ack === "function") ack({ ok: true, data: savedMessage });
    } catch (error) {
      console.error("Error handling sendMessage:", error.message);
      socket.emit("sendError", { error: error.message });
      if (typeof ack === "function") ack({ ok: false, error: error.message });
    }
  });

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
    if (socket.userId) {
      removeSocketFromUser(socket, socket.userId);
      console.log(`Cleaned up socket ${socket.id} for userId ${socket.userId}`);
    }
  });
});

app.use(cors({
  origin: corsOriginCheck,
  credentials: true
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

app.get("/", (req, res) => {
  res.send("Backend running 🚀");
});

app.get(["/health", "/api/health"], (req, res) => {
  res.status(200).json({ status: "ok", time: new Date().toISOString() });
}); 
app.get("/api/items", async (req, res) => {
  try {
    const { type, status } = req.query;

    const filter = {};

    if (type) filter.type = type;
    if (status) filter.status = status;

    const items = await Item.find(filter)
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/items", async (req, res) => {
  try {
    const item = await Item.create({
      title: req.body.title,
      type: req.body.type,
      category: req.body.category,
      description: req.body.description,
      location: req.body.location,
      price: req.body.price,
      imageUrl: req.body.imageUrl,
       userId: req.body.userId 
    });
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/items/:id", async (req, res) => {
  try {
    const item = await Item.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    if (!item) return res.status(404).json({ error: "Item not found" });
    res.json(item);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/items/:id", async (req, res) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: "Item not found" });
    res.json({ message: "Item deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required."
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long."
      });
    }

    const escapedEmail = cleanEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const existingUser = await User.findOne({
      email: { $regex: new RegExp(`^${escapedEmail}$`, "i") }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword
    });

    const token = jwt.sign(
      { _id: user._id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET || "cc_jwt_secret_key_2026",
      { expiresIn: "7d" }
    );

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        bio: user.bio,
        branch: user.branch,
        phone_no: user.phone_no,
        isVerified: user.isVerified,
        verificationStatus: user.verificationStatus,
        rollNumber: user.rollNumber
      }
    });
  } catch (error) {
    console.log("REGISTER ERROR:", error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!cleanEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    const escapedEmail = cleanEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const user = await User.findOne({
      email: { $regex: new RegExp(`^${escapedEmail}$`, "i") }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "No account found with this email."
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid password."
      });
    }

    const token = jwt.sign(
      { _id: user._id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET || "cc_jwt_secret_key_2026",
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        bio: user.bio,
        branch: user.branch,
        phone_no: user.phone_no,
        isVerified: user.isVerified,
        verificationStatus: user.verificationStatus,
        rollNumber: user.rollNumber
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

app.post(["/demo-login", "/api/demo-login"], async (req, res) => {
  try {
    const demoEmail = "demo.student@ietdavv.edu.in";
    let demoUser = await User.findOne({ email: demoEmail });

    if (!demoUser) {
      const hashedPassword = await bcrypt.hash("ietconnect_demo_2026", 10);
      demoUser = await User.create({
        name: "(IET Demo)",
        email: demoEmail,
        password: hashedPassword,
        branch: "Computer Engineering",
        bio: "IET DAVV demo student exploring the campus marketplace, lost & found, and clubs.",
        phone_no: "+91 9876543210",
        role: "user",
        isVerified: true,
        verificationStatus: "verified",
        rollNumber: "24C0001"
      });
    }

    const token = jwt.sign(
      { _id: demoUser._id, name: demoUser.name, email: demoUser.email, role: demoUser.role },
      process.env.JWT_SECRET || "cc_jwt_secret_key_2026",
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      message: "IET Connect demo login successful",
      token,
      user: {
        _id: demoUser._id,
        name: demoUser.name,
        email: demoUser.email,
        role: demoUser.role,
        bio: demoUser.bio,
        branch: demoUser.branch,
        phone_no: demoUser.phone_no,
        isVerified: demoUser.isVerified,
        verificationStatus: demoUser.verificationStatus,
        rollNumber: demoUser.rollNumber
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});
app.get("/api/profile/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password");
    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/users", async (req, res) => {
  try {
    const users = await User.find().select("name email");
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.put("/api/profile/:id", async (req, res) => {
  try {
    const { name, bio, branch, phone_no } = req.body;
    const updateFields = { bio, branch, phone_no };
    if (typeof name === "string" && name.trim()) {
      updateFields.name = name.trim();
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true }
    ).select("-password");
    if (!user) {
  return res.status(404).json({
    message: "User not found"
  });
}
  res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/myposts/:userId", async (req, res) => {
  try {
    const posts = await Item.find({
      userId: req.params.userId
    }).sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

const requireAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Access denied. No token provided." });
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "cc_jwt_secret_key_2026");
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token." });
  }
};

app.post("/api/clubs", requireAuth, async (req, res) => {
  try {
    const club = await Club.create({
      clubName: req.body.clubName,
      headName: req.body.headName,
      foundedYear: req.body.foundedYear,
      description: req.body.description,
      createdBy: req.user._id.toString(),
      clubAdmin: req.user._id,
      status: "pending"
    });

    res.status(201).json(club);

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});
app.get("/api/clubs", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    let filter = { status: "approved" };

    if (authHeader && authHeader.startsWith("Bearer ")) {
      try {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "cc_jwt_secret_key_2026");
        
        if (decoded.role === "admin") {
          filter = {};
        } else {
          filter = {
            $or: [
              { status: "approved" },
              { createdBy: decoded._id.toString() },
              { clubAdmin: decoded._id }
            ]
          };
        }
      } catch (jwtErr) {
       
      }
    }

    const clubs = await Club.find(filter).sort({ createdAt: -1 });
    res.json(clubs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.get("/api/clubs/:id", async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);

    if (!club) {
      return res.status(404).json({
        message: "Club not found"
      });
    }

    res.json(club);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.put("/api/clubs/:id", requireAuth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) {
      return res.status(404).json({ error: "Club not found" });
    }

    const clubAdminId = club.clubAdmin ? club.clubAdmin.toString() : club.createdBy;

    
    if (clubAdminId !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ error: "Access denied. Only the club admin can make changes." });
    }

    const updatedClub = await Club.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.json(updatedClub);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
const isAdmin = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Access denied. No token provided." });
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "cc_jwt_secret_key_2026");
    if (decoded.role !== "admin") {
      return res.status(403).json({ error: "Access denied. Admins only." });
    }
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token." });
  }
};

const canPostAnnouncement = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Access denied. No token provided." });
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "cc_jwt_secret_key_2026");
    req.user = decoded;

    if (decoded.role === "admin") {
      return next();
    }

    const { clubName } = req.body;
    if (!clubName) {
      return res.status(400).json({ error: "Club name is required." });
    }

    const club = await Club.findOne({
      clubName: { $regex: new RegExp(`^${clubName.trim()}$`, "i") },
      status: "approved"
    });

    if (!club) {
      return res.status(403).json({ error: "Access denied. Club does not exist or is not approved." });
    }

    if (club.clubAdmin && club.clubAdmin.toString() === decoded._id.toString()) {
      return next();
    }

    return res.status(403).json({ error: "Access denied. You are not the admin of this club." });
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
};


app.put("/api/clubs/:id/approve", isAdmin, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) {
      return res.status(404).json({ error: "Club not found." });
    }

    club.status = "approved";
    await club.save();

    res.json({ message: "Club approved successfully!", club });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/clubs/:id", requireAuth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) {
      return res.status(404).json({ error: "Club not found." });
    }

    const isCreator = club.createdBy === req.user._id.toString() || (club.clubAdmin && club.clubAdmin.toString() === req.user._id.toString());
    const isGlobalAdmin = req.user.role === "admin";

    if (!isCreator && !isGlobalAdmin) {
      return res.status(403).json({ error: "Access denied. Only admins or the creator can reject/delete this club request." });
    }

    await Club.findByIdAndDelete(req.params.id);
    res.json({ message: "Club request deleted/rejected successfully." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/announcements", canPostAnnouncement, async (req, res) => {
  try {
    const announcement = await Announcement.create({
      clubName: req.body.clubName,
      title: req.body.title,
      venue: req.body.venue,
      date: req.body.date,
      time: req.body.time,
      description: req.body.description
    });

    res.status(201).json(announcement);

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});
app.get("/api/announcements", async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .sort({ createdAt: -1 });

    res.json(announcements);
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});
app.get("/api/announcements/latest", async (req, res) => {
  try {
    const announcements = await Announcement
      .find()
      .sort({ createdAt: -1 }) 
      .limit(3); 
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.get("/api/myannouncements/:userId", requireAuth, async (req, res) => {
  try {
    const userId = req.params.userId;
    if (req.user.role === "admin") {
      const announcements = await Announcement.find().sort({ createdAt: -1 });
      return res.json(announcements);
    }

    const clubs = await Club.find({ clubAdmin: userId });
    const clubNames = clubs.map(c => c.clubName);

    const announcements = await Announcement.find({ clubName: { $in: clubNames } }).sort({ createdAt: -1 });
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/announcements/:id", requireAuth, async (req, res) => {
  try {
    const ann = await Announcement.findById(req.params.id);
    if (!ann) {
      return res.status(404).json({ error: "Announcement not found." });
    }

    if (req.user.role !== "admin") {
      const club = await Club.findOne({
        clubName: { $regex: new RegExp(`^${ann.clubName.trim()}$`, "i") },
        clubAdmin: req.user._id
      });
      if (!club) {
        return res.status(403).json({ error: "Access denied. You are not authorized to update this announcement." });
      }
    }

    ann.title = req.body.title || ann.title;
    ann.venue = req.body.venue || ann.venue;
    ann.date = req.body.date || ann.date;
    ann.time = req.body.time || ann.time;
    ann.description = req.body.description !== undefined ? req.body.description : ann.description;

    await ann.save();
    res.json({ message: "Announcement updated successfully!", announcement: ann });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/announcements/:id", requireAuth, async (req, res) => {
  try {
    const ann = await Announcement.findById(req.params.id);
    if (!ann) {
      return res.status(404).json({ error: "Announcement not found." });
    }

    if (req.user.role !== "admin") {
      const club = await Club.findOne({
        clubName: { $regex: new RegExp(`^${ann.clubName.trim()}$`, "i") },
        clubAdmin: req.user._id
      });
      if (!club) {
        return res.status(403).json({ error: "Access denied. You are not authorized to delete this announcement." });
      }
    }

    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: "Announcement deleted successfully!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/messages", requireAuth, async (req, res) => {
  try {
    const senderId = String(req.user._id);
    const receiverId = req.body.receiverId ? String(req.body.receiverId) : "";
    const text = typeof (req.body.text ?? req.body.message) === "string"
      ? (req.body.text ?? req.body.message).trim()
      : "";

    if (!senderId || !receiverId || !text) {
      return res.status(400).json({ error: "senderId, receiverId, and text are required." });
    }

    if (senderId === receiverId) {
      return res.status(400).json({ error: "Cannot send messages to yourself." });
    }

    const message = await Message.create({
      senderId,
      receiverId,
      text
    });

    io.to(receiverId).emit("receiveMessage", message);
    io.to(senderId).emit("messageSent", message);

    res.status(201).json(message);
  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});


app.get("/api/messages/conversations/:userId", requireAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    if (String(req.user._id) !== String(userId)) {
      return res.status(403).json({ error: "Access denied. You can only view your own conversations." });
    }

    const messages = await Message.find({
      $or: [{ senderId: userId }, { receiverId: userId }]
    }).sort({ createdAt: -1 });

    const conversationMap = new Map();
    for (const msg of messages) {
      if (!msg.senderId || !msg.receiverId) continue;
      const sId = msg.senderId.toString();
      const rId = msg.receiverId.toString();
      if (sId === rId) continue;
      const otherId = sId === userId ? rId : sId;
      if (!conversationMap.has(otherId)) {
        conversationMap.set(otherId, msg);
      }
    }

    const conversations = [];
    for (const [otherId, lastMsg] of conversationMap.entries()) {
      const otherUser = await User.findById(otherId).select("name email");
      if (otherUser) {
        const username = otherUser.name || "Unknown User";
        const avatar = username.split(" ").filter(Boolean).map(n => n[0]).join("").toUpperCase().slice(0, 2);
        const unreadCount = await Message.countDocuments({
          senderId: otherId,
          receiverId: userId,
          isRead: { $ne: true }
        });

        conversations.push({
          userId: otherId,
          username: username,
          avatar: avatar || "U",
          lastMessage: lastMsg.text,
          time: lastMsg.createdAt,
          unreadCount: unreadCount
        });
      }
    }
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/messages/unread-count/:userId", requireAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    if (String(req.user._id) !== String(userId)) {
      return res.status(403).json({ error: "Access denied." });
    }

    const count = await Message.countDocuments({
      receiverId: userId,
      isRead: { $ne: true }
    });

    res.json({ count });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: error.message,
      stack: error.stack
    });
  }
});

app.get("/api/messages/:userId1/:userId2", requireAuth, async (req, res) => {
  try {
    const { userId1, userId2 } = req.params;
    const authId = String(req.user._id);
    if (authId !== String(userId1) && authId !== String(userId2)) {
      return res.status(403).json({ error: "Access denied. You can only view your own chat messages." });
    }

    const messages = await Message.find({
      $or: [
        { senderId: userId1, receiverId: userId2 },
        { senderId: userId2, receiverId: userId1 }
      ]
    }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/messages/read/:senderId/:receiverId", requireAuth, async (req, res) => {
  try {
    const { senderId, receiverId } = req.params;
    if (String(req.user._id) !== String(receiverId)) {
      return res.status(403).json({ error: "Access denied." });
    }

    await Message.updateMany(
      { senderId: senderId, receiverId: receiverId, isRead: { $ne: true } },
      { $set: { isRead: true } }
    );

    io.to(String(receiverId)).emit("messagesRead", { senderId, receiverId });
    io.to(String(senderId)).emit("messagesRead", { senderId, receiverId });

    res.json({ success: true, message: "Messages marked as read" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/feedback", async (req, res) => {
  try {
    const feedback = await Feedback.create({
      userId: req.body.userId,
      feedbackType: req.body.feedbackType,
      subject: req.body.subject,
      message: req.body.message
    });
    res.status(201).json(feedback);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/reviews", async (req, res) => {
  try {
    const review = await Review.create({
      recipientId: req.body.recipientId,
      reviewerName: req.body.reviewerName,
      rating: req.body.rating,
      text: req.body.text
    });
    res.status(201).json(review);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/api/reviews/:userId", async (req, res) => {
  try {
    const reviews = await Review.find({ recipientId: req.params.userId }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/forgot-password/verify-email", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required." });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "No account found with this email." });
    }
    res.json({ success: true, message: "Email verified. OTP sent simulation." });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/forgot-password/reset", async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }
    if (code !== "1234") {
      return res.status(400).json({ success: false, message: "Invalid verification code." });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();
    res.json({ success: true, message: "Password reset successfully!" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put("/api/profile/:id/change-password", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { currentPassword, newPassword } = req.body;


    if (req.user._id !== id) {
      return res.status(403).json({ error: "Access denied. Unauthorized request." });
    }

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Current and new passwords are required." });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Incorrect current password." });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.json({ success: true, message: "Password updated successfully!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


app.post("/api/profile/:id/verification", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const rollNumber = (req.body.rollNumber || req.body.studentIdNumber || "").trim();

    if (req.user._id !== id) {
      return res.status(403).json({ error: "Access denied. Unauthorized request." });
    }

    if (!rollNumber) {
      return res.status(400).json({ error: "Roll number is required." });
    }


    const user = await User.findByIdAndUpdate(
      id,
      {
        rollNumber,
        verificationStatus: "pending",
        isVerified: false
      },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    res.json({
      success: true,
      message: "Account details submitted successfully! Pending admin approval.",
      isVerified: user.isVerified,
      verificationStatus: user.verificationStatus
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


app.get("/api/admin/pending-verifications", isAdmin, async (req, res) => {
  try {
    const users = await User.find({ verificationStatus: "pending" });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/admin/approve-student/:id", isAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        verificationStatus: "verified",
        isVerified: true
      },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }
    res.json({ message: "Student verified successfully!", user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/admin/reject-student/:id", isAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        verificationStatus: "unverified",
        isVerified: false,
        rollNumber: ""
      },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }
    res.json({ message: "Student verification request rejected successfully." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});