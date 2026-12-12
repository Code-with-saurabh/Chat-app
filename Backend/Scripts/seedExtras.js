// Adds demo chats, media and unread notifications on top of `npm run seed`.
// Deletes nothing, and does nothing if it has already run.
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const mongoose = require("mongoose");
const config = require("../config/env");
const User = require("../models/userSchema.models");
const Conversation = require("../models/conversationSchema.models");
const Message = require("../models/messageSchema.models");
const Notification = require("../models/notificationSchema.model");
const { MEDIA_DIR } = require("../Middleware/MediaUpload.middleware");

// A small gradient picture.
const makePng = (width, height) => {
    const chunk = (type, data) => {
        const body = Buffer.concat([Buffer.from(type), data]);
        const length = Buffer.alloc(4);
        const crc = Buffer.alloc(4);
        length.writeUInt32BE(data.length);
        crc.writeUInt32BE(zlib.crc32(body));
        return Buffer.concat([length, body, crc]);
    };
    const header = Buffer.alloc(13);
    header.writeUInt32BE(width, 0);
    header.writeUInt32BE(height, 4);
    header.set([8, 2, 0, 0, 0], 8); // 8-bit RGB

    const rows = [];
    for (let y = 0; y < height; y++) {
        const row = Buffer.alloc(1 + width * 3);
        for (let x = 0; x < width; x++) {
            row.set([(x * 255) / width, 200 - (y * 100) / height, 120], 1 + x * 3);
        }
        rows.push(row);
    }

    return Buffer.concat([
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        chunk("IHDR", header),
        chunk("IDAT", zlib.deflateSync(Buffer.concat(rows))),
        chunk("IEND", Buffer.alloc(0)),
    ]);
};

// A one second beep.
const makeWav = () => {
    const rate = 8000;
    const data = Buffer.alloc(rate * 2);
    for (let i = 0; i < rate; i++) {
        data.writeInt16LE(Math.round(6000 * Math.sin((2 * Math.PI * 440 * i) / rate)), i * 2);
    }
    const header = Buffer.alloc(44);
    header.write("RIFF", 0);
    header.writeUInt32LE(36 + data.length, 4);
    header.write("WAVEfmt ", 8);
    header.writeUInt32LE(16, 16);
    header.writeUInt16LE(1, 20); // PCM
    header.writeUInt16LE(1, 22); // mono
    header.writeUInt32LE(rate, 24);
    header.writeUInt32LE(rate * 2, 28);
    header.writeUInt16LE(2, 32);
    header.writeUInt16LE(16, 34);
    header.write("data", 36);
    header.writeUInt32LE(data.length, 40);
    return Buffer.concat([header, data]);
};

const makePdf = () => {
    const stream = "BT /F1 24 Tf 60 740 Td (Demo project report) Tj ET";
    const objects = [
        "<< /Type /Catalog /Pages 2 0 R >>",
        "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
        `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ];
    let pdf = "%PDF-1.4\n";
    const offsets = objects.map((object, i) => {
        const offset = pdf.length;
        pdf += `${i + 1} 0 obj\n${object}\nendobj\n`;
        return offset;
    });
    const xref = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    pdf += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return Buffer.from(pdf);
};

const saveFile = (name, content) => {
    fs.writeFileSync(path.join(MEDIA_DIR, name), content);
    return `/uploads/media/${name}`;
};

const findConversation = async (a, b) =>
    (await Conversation.findOne({ members: { $all: [a._id, b._id] }, isGroup: false })) ||
    Conversation.create({ members: [a._id, b._id] });

const seedExtras = async () => {
    await mongoose.connect(config.mongoUri);

    if (await Message.exists({ media: /^\/uploads\/media\/seed-/ })) {
        console.log("Extra demo data is already there. Nothing to do.");
        return;
    }

    const found = await User.find({ Username: { $in: ["alice", "bob", "charlie"] } });
    const byName = Object.fromEntries(found.map((u) => [u.Username, u]));
    const { alice, bob, charlie } = byName;
    if (!alice || !bob || !charlie) {
        throw new Error("Seed users not found. Run `npm run seed` first.");
    }

    const minutesAgo = (m) => new Date(Date.now() - m * 60000);
    const withBob = await findConversation(alice, bob);
    const withCharlie = await findConversation(alice, charlie);

    const messages = await Message.insertMany([
        { conversationId: withBob._id, sender: bob._id, text: "I have the new screens ready, sending them now.", createdAt: minutesAgo(30) },
        { conversationId: withBob._id, sender: bob._id, messageType: "image", media: saveFile("seed-screen.png", makePng(520, 400)), createdAt: minutesAgo(29) },
        { conversationId: withBob._id, sender: alice._id, text: "Looks great! Can you send the report too?", createdAt: minutesAgo(25) },
        { conversationId: withBob._id, sender: bob._id, messageType: "file", media: saveFile("seed-report.pdf", makePdf()), createdAt: minutesAgo(8) },
        { conversationId: withBob._id, sender: bob._id, messageType: "audio", media: saveFile("seed-note.wav", makeWav()), createdAt: minutesAgo(6) },
        { conversationId: withCharlie._id, sender: charlie._id, text: "Found one bug on staging.", createdAt: minutesAgo(4) },
        { conversationId: withCharlie._id, sender: charlie._id, text: "Can we talk in 10 minutes?", createdAt: minutesAgo(3) },
    ]);

    for (const conversation of [withBob, withCharlie]) {
        const last = messages.filter((m) => m.conversationId.equals(conversation._id)).at(-1);
        await Conversation.findByIdAndUpdate(conversation._id, { lastMessage: last._id });
    }

    // Unread badges for alice.
    await Notification.insertMany(
        [[bob, withBob], [bob, withBob], [charlie, withCharlie], [charlie, withCharlie]].map(
            ([sender, conversation]) => ({
                recipient: alice._id,
                sender: sender._id,
                conversationId: conversation._id,
                type: "message",
            })
        )
    );

    console.log(`Added ${messages.length} messages and 4 unread notifications.`);
};

seedExtras()
    .then(() => mongoose.disconnect())
    .catch((error) => {
        console.error("Seeding error:", error.message);
        process.exit(1);
    });
