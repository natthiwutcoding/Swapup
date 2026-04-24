# SwapUp - Skill Exchange Platform

**SwapUp** เป็นแพลตฟอร์มการเรียนรู้แบบ Peer-to-Peer ในรูปแบบ Single Page Application (SPA) ที่ช่วยให้ผู้ใช้งานสามารถแลกเปลี่ยนทักษะความรู้กันได้โดยไม่มีค่าใช้จ่าย (Free Skill Exchange) โปรเจกต์นี้เป็นส่วนหนึ่งของวิชาโครงงานจบการศึกษา (Graduation Project) คณะเทคโนโลยีสารสนเทศ มหาวิทยาลัยบูรพา

**Live Demo:** [คลิกเพื่อเข้าสู่เว็บไซต์จริง (Vercel)](https://swapup-ashy.vercel.app/)

## Key Features (ฟีเจอร์หลัก)
* **Smart Matching System:** อัลกอริทึมจับคู่ผู้ใช้งานโดยคำนวณจากทักษะที่สนใจร่วมกันและพิกัดตำแหน่งของผู้ใช้ (Geographical Proximity) 
* **Real-time Chat:** ระบบแชทพูดคุยสื่อสารระหว่างผู้ใช้งานแบบเรียลไทม์เพื่อตกลงการแลกเปลี่ยนทักษะ 
* **User Authentication:** ระบบสมัครสมาชิกและเข้าสู่ระบบที่ปลอดภัยผ่านทาง Supabase Auth 
* **Portfolio Profiles:** หน้าโปรไฟล์ที่แสดงผลงานและทักษะของผู้ใช้ พร้อมระบบรีวิวเพื่อสร้างความน่าเชื่อถือในคอมมูนิตี้
* **Responsive UI:** หน้าจอที่รองรับการใช้งานทุกอุปกรณ์ พัฒนาด้วย React และ Tailwind CSS 

## Tech Stack (เทคโนโลยีที่ใช้)
* **Front-end:** React.js, Tailwind CSS 
* **Back-end & Auth:** Supabase 
* **Database:** PostgreSQL (ผ่าน Supabase) 
* **Media Storage:** Cloudinary (สำหรับจัดการรูปภาพผลงานและโปรไฟล์)

## 📂 Folder Structure (โครงสร้างโปรเจกต์)
```text
SWAPUP-REACT-TAILWIND/
├── migrations/           # ไฟล์จัดการฐานข้อมูลของ Supabase
├── public/               # ไฟล์ Static assets และ index.html
└── src/
    ├── assets/           # ไฟล์รูปภาพและโลโก้โปรเจกต์
    ├── components/       # UI Components (เช่น Chat, Rating, CloudinaryImage)
    ├── layouts/          # โครงสร้าง Layout หลักของหน้าเว็บ
    ├── pages/            # หน้าการทำงานหลัก (Match, Profile, Search, Auth ฯลฯ)
    ├── utils/            # ฟังก์ชันเสริมและ Configuration (Cloudinary config)
    ├── App.js            # ไฟล์จัดการ Routing หลัก
    ├── index.js          # Entry point ของแอปพลิเคชัน
    └── supabase.js       # การตั้งค่าเชื่อมต่อ Supabase Client
├── .env                  # ไฟล์เก็บ API Keys 
└── .env.example          # ตัวอย่างการตั้งค่า Environment Variables
```

## Author (ผู้พัฒนา)
**Natthiwut Nuambangkwan**
* **Education:** Bachelor of Science in Information Technology for Digital Industry
, Burapha University 
* **GitHub:** [@65160113](https://github.com/65160113) 
* **Email:** natthiwut.oil@gmail.com 

**Techit Sitthiprasat**
* **Education:** Bachelor of Science in Information Technology for Digital Industry
, Burapha University 
* **GitHub:** [@65160020](https://github.com/65160020) 
* **Email:** 65160020@go.buu.ac.th