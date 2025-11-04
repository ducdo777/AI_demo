import React from 'react';
import { Message as MessageType } from '../types';
import { UserIcon, BotIcon } from './Icons';

interface MessageProps {
    message: MessageType;
}

const Message: React.FC<MessageProps> = ({ message }) => {
    const isModel = message.role === 'model';

    const renderContent = (text: string) => {
        // Chỉ áp dụng logic này cho tin nhắn của model
        if (!isModel) {
            return <p className="whitespace-pre-wrap">{text}</p>;
        }

        // Regex để tìm các URL hình ảnh từ Google Cloud Storage
        const urlRegex = /(https:\/\/storage\.googleapis\.com\/[^\s]+\.(?:png|jpg|jpeg|gif|webp))/g;
        
        // Regex để kiểm tra xem một chuỗi có phải là URL hình ảnh hay không
        const urlRegexTest = /^(https:\/\/storage\.googleapis\.com\/[^\s]+\.(?:png|jpg|jpeg|gif|webp))$/;

        const parts = text.split(urlRegex);

        // Nếu không có URL nào được tìm thấy, trả về văn bản gốc
        if (parts.length <= 1) {
            return <p className="whitespace-pre-wrap">{text}</p>;
        }

        return (
            <div className="whitespace-pre-wrap">
                {parts.map((part, index) => {
                    if (part && urlRegexTest.test(part)) {
                        return (
                            <div key={index} className="my-2">
                                <img 
                                    src={part} 
                                    alt="Hình ảnh sản phẩm" 
                                    className="rounded-lg max-w-sm h-auto border border-gray-700"
                                    onError={(e) => (e.currentTarget.style.display = 'none')}
                                />
                            </div>
                        );
                    }
                    if (part) {
                        return <span key={index}>{part}</span>;
                    }
                    return null;
                })}
            </div>
        );
    };

    return (
        <div className={`flex items-start gap-4 my-4 ${isModel ? '' : 'flex-row-reverse'}`}>
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isModel ? 'bg-brand-primary' : 'bg-gray-600'}`}>
                {isModel ? <BotIcon className="w-5 h-5" /> : <UserIcon className="w-5 h-5" />}
            </div>
            <div className={`p-4 rounded-lg max-w-lg ${isModel ? 'bg-gray-800' : 'bg-brand-secondary'}`}>
                {renderContent(message.text)}
            </div>
        </div>
    );
};

export default Message;