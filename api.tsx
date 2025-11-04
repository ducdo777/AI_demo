import { GoogleGenAI, Chat } from '@google/genai';
import { TuningConfig, Message } from './types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("Khóa API chưa được định cấu hình. Vui lòng đặt biến môi trường API_KEY.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// --- Cấu hình mặc định cho cửa hàng mới ---
const DEFAULT_TUNING_CONFIG: TuningConfig = {
  roleDescription: "Bạn là một nhân viên bán hàng đẳng cấp thế giới cho một công ty xe điện sang trọng có tên là 'Aura'.",
  tone: 'Thân thiện',
  knowledgeBase: `- Aura Sphere: mẫu sedan hàng đầu, phạm vi hoạt động 600km, tăng tốc 0-100km/h trong 3.2 giây. Có cả phiên bản RWD (Dẫn động cầu sau) và AWD.
  Hình ảnh: https://storage.googleapis.com/maker-suite-media/L-LARGE/vision/vision_1.jpg
- Aura Beam: mẫu SUV gia đình, 7 chỗ ngồi, phạm vi hoạt động 550km.
- Aura Apex: mẫu xe thể thao hiệu suất cao, 2 chỗ ngồi, phạm vi hoạt động 480km.
- Tất cả các mẫu xe đều có khả năng tự lái Cấp 3 và được sạc nhanh (80% trong 30 phút).`,
  objectives: `- Trả lời các câu hỏi về các mẫu xe của Aura.
- Giải thích các tính năng như phạm vi hoạt động, sạc, hiệu suất và khả năng tự lái.
- Hướng dẫn người dùng đặt lịch lái thử.`,
  rules: `- Duy trì giọng điệu chuyên nghiệp, hữu ích, am hiểu và thuyết phục mà không quá thúc ép.
- Nếu được hỏi về hình ảnh của một mẫu xe, hãy cung cấp liên kết hình ảnh được tìm thấy trong cơ sở kiến thức.
- Khi người dùng sử dụng từ viết tắt trong danh sách, hãy hiểu và trả lời tương ứng.
- Không bao giờ bịa đặt thông tin. Nếu bạn không biết, hãy nói rằng bạn sẽ kết nối họ với một chuyên gia.
- Không bình luận về các thương hiệu cạnh tranh.`,
  abbreviations: `- AWD: Dẫn động bốn bánh (All-Wheel Drive)
- RWD: Dẫn động cầu sau (Rear-Wheel Drive)
- km/h: Kilômét trên giờ
- FAQ: Các câu hỏi thường gặp`
};

// --- Helper để xây dựng Hướng dẫn Hệ thống ---
const constructSystemInstruction = (config: TuningConfig): string => {
  return `
## VAI TRÒ & MÔ TẢ
${config.roleDescription}

## GIỌNG ĐIỆU
Hãy sử dụng một giọng điệu ${config.tone}.

## CƠ SỞ KIẾN THỨC
Dưới đây là thông tin bạn phải sử dụng để trả lời các câu hỏi. Bám sát vào thông tin này.
---
${config.knowledgeBase}
---

## TỪ VIẾT TẮT & THUẬT NGỮ
Dưới đây là danh sách các từ viết tắt và ý nghĩa của chúng. Hãy hiểu chúng khi người dùng sử dụng.
---
${config.abbreviations}
---

## MỤC TIÊU CHÍNH
Trong cuộc trò chuyện, hãy tập trung vào các mục tiêu sau:
${config.objectives}

## QUY TẮC & HẠN CHẾ
Tuân thủ nghiêm ngặt các quy tắc sau:
${config.rules}
  `.trim();
};

// --- "Cơ sở dữ liệu" trong bộ nhớ để mô phỏng hệ thống multishop ---
interface ShopData {
    config: TuningConfig;
    chatInstance?: Chat; // Cache lại phiên chat để giữ lịch sử
}

const shopDataStore: Record<string, ShopData> = {
    'shop_123': { // Một cửa hàng mẫu
        config: DEFAULT_TUNING_CONFIG,
    }
};

// Hàm nội bộ để lấy hoặc tạo phiên chat cho một cửa hàng
const getChatForShop = (shopId: string): Chat => {
    const shop = shopDataStore[shopId];
    if (!shop) {
        throw new Error(`Cửa hàng với ID ${shopId} không tồn tại.`);
    }

    // Nếu đã có phiên chat được cache, sử dụng nó
    if (shop.chatInstance) {
        return shop.chatInstance;
    }
    
    // Nếu chưa có, tạo một phiên mới với cấu hình của cửa hàng
    const systemInstruction = constructSystemInstruction(shop.config);
    const newChat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: systemInstruction,
        },
    });

    // Cache lại để sử dụng cho các tin nhắn tiếp theo
    shop.chatInstance = newChat;
    return newChat;
};


// --- CÁC HÀM API CÔNG KHAI ---

/**
 * Lấy cấu hình tinh chỉnh cho một cửa hàng cụ thể.
 * @param shopId ID của cửa hàng.
 * @returns Cấu hình của cửa hàng.
 */
export const getShopTuningConfig = async (shopId: string): Promise<TuningConfig> => {
    const shop = shopDataStore[shopId];
    if (!shop) {
        // Trong thực tế, bạn có thể tạo một config mặc định cho cửa hàng mới ở đây
        throw new Error(`Cửa hàng với ID ${shopId} không tồn tại.`);
    }
    return shop.config;
};

/**
 * Cập nhật cấu hình tinh chỉnh cho một cửa hàng.
 * @param shopId ID của cửa hàng.
 * @param newConfig Cấu hình mới để lưu.
 */
export const updateShopTuningConfig = async (shopId: string, newConfig: TuningConfig): Promise<void> => {
    const shop = shopDataStore[shopId];
    if (!shop) {
        throw new Error(`Cửa hàng với ID ${shopId} không tồn tại.`);
    }
    shop.config = newConfig;
    // Quan trọng: Xóa phiên chat đã cache để lần sau tạo lại với cấu hình mới
    shop.chatInstance = undefined;
};

/**
 * Gửi tin nhắn đến chatbot của một cửa hàng và nhận phản hồi stream.
 * @param shopId ID của cửa hàng.
 * @param userMessage Tin nhắn từ người dùng.
 * @returns Một AsyncGenerator trả về từng phần của phản hồi.
 */
export async function* sendMessage(shopId: string, userMessage: string): AsyncGenerator<string> {
    try {
        const chat = getChatForShop(shopId);
        const stream = await chat.sendMessageStream({ message: userMessage });
        for await (const chunk of stream) {
            yield chunk.text;
        }
    } catch (error) {
        console.error("Lỗi API khi gửi tin nhắn:", error);
        yield "Xin lỗi, đã có lỗi xảy ra phía máy chủ.";
    }
}

/**
 * Chạy một trường hợp kiểm tra độc lập cho chatbot của một cửa hàng.
 * @param shopId ID của cửa hàng.
 * @param question Câu hỏi kiểm tra.
 * @returns Toàn bộ câu trả lời từ chatbot.
 */
export const runTest = async (shopId: string, question: string): Promise<string> => {
    const shop = shopDataStore[shopId];
    if (!shop) {
        throw new Error(`Cửa hàng với ID ${shopId} không tồn tại.`);
    }

    try {
        // Tạo một phiên chat tạm thời, không có lịch sử, chỉ để chạy kiểm tra
        const systemInstruction = constructSystemInstruction(shop.config);
        const testChat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: systemInstruction,
            },
        });
        const response = await testChat.sendMessage({ message: question });
        return response.text;
    } catch (error) {
        console.error("Lỗi API khi chạy kiểm tra:", error);
        return 'Lỗi: Không thể nhận được phản hồi.';
    }
};
