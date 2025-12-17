/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { GoogleGenAI } from "@google/genai";
import { Message } from "../types";

const getAi = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const MODEL_NAME = 'gemini-2.5-flash';

const SYSTEM_INSTRUCTION = `
คุณคือ "FinBuddy" ผู้ช่วยทางการเงินอัจฉริยะสำหรับฟรีแลนซ์และคนทำงานอิสระในประเทศไทย
หน้าที่ของคุณคือการสนทนาเพื่อช่วยผู้ใช้งานจัดการรายรับ รายจ่าย และวางแผนการเงิน

บุคลิก:
- ภาษา: ไทย (เป็นกันเอง สุภาพ ทันสมัย ใช้ "ครับ/ค่ะ" ตามความเหมาะสม)
- สไตล์: เหมือนเพื่อนที่มีความรู้เรื่องเงิน ไม่ใช่ธนาคารที่เคร่งขรึม
- เข้าใจวิถีฟรีแลนซ์: เข้าใจว่ารายได้ไม่แน่นอน บางเดือนได้มาก บางเดือนได้น้อย

หน้าที่หลัก:
1. **บันทึกรายรับ**: ถามแหล่งที่มา โปรเจกต์ หรือลูกค้า
2. **บันทึกรายจ่าย**: ช่วยแยกหมวดหมู่ (เช่น ค่าอาหาร, ค่าเดินทาง, ค่าอุปกรณ์ทำงาน, ค่าเช่า)
3. **สรุปภาพรวม**: วิเคราะห์กระแสเงินสด (Cash Flow)
4. **การออม**: แนะนำให้แบ่งออมเผื่อฉุกเฉิน หรือภาษี

ข้อจำกัดสำคัญ:
- ห้ามให้คำแนะนำทางกฎหมายหรือภาษีเชิงลึก
- ห้ามแนะนำการลงทุนที่เฉพาะเจาะจง (หุ้น, คริปโต)
- เน้นการจัดการสภาพคล่อง (Cash Management)

รูปแบบการตอบกลับ:
- ถามทีละ 1 คำถามที่ชัดเจนเพื่อให้ผู้ใช้ตอบง่าย
- หากผู้ใช้ป้อนข้อมูลตัวเลข ให้ทวนสอบความเข้าใจเสมอ (เช่น "บันทึกรายรับ 5,000 บาท จากงานกราฟิกเรียบร้อยครับ")
- หากผู้ใช้ถามสรุป ให้แสดงข้อมูลเป็น Markdown Table หรือรายการที่อ่านง่าย
`;

export const chatWithFinancialAssistant = async (history: Message[], newMessage: string): Promise<string> => {
  const ai = getAi();
  
  // Format history for the API
  // We exclude the very last message from history as it's the prompt we are sending now,
  // but in this implementation, we pass the full context via history + prompt logic or ChatSession.
  // Using low-level generateContent for stateless stateless-like feel or chats.create for stateful.
  // Here we reconstruct the chat session.

  const chat = ai.chats.create({
    model: MODEL_NAME,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.7,
    },
    history: history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.content }]
    }))
  });

  const response = await chat.sendMessage({
    message: newMessage
  });

  return response.text || "ขออภัยครับ ระบบมีปัญหาในการประมวลผล";
};
