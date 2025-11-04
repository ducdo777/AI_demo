import React, { useState } from 'react';
import { TuningConfig, ToneOfVoice } from '../types';

interface TuningPanelProps {
    initialConfig: TuningConfig;
    onSave: (config: TuningConfig) => void;
}

const TuningPanel: React.FC<TuningPanelProps> = ({ initialConfig, onSave }) => {
    const [config, setConfig] = useState<TuningConfig>(initialConfig);
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        onSave(config);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };
    
    const handleInputChange = (field: keyof TuningConfig, value: string | ToneOfVoice) => {
        setConfig(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="p-6 h-full flex flex-col">
            <header className="pb-4 border-b border-gray-700">
                <h1 className="text-xl font-bold text-gray-100">Tinh chỉnh Persona của Agent</h1>
                <p className="text-sm text-gray-400 mt-1">Định hình hành vi, kiến thức và mục tiêu của chatbot. Thao tác này sẽ đặt lại cuộc trò chuyện hiện tại.</p>
            </header>
            
            <div className="flex-1 mt-6 overflow-y-auto pr-2 space-y-6">
                {/* Persona & Tone Section */}
                <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                    <h2 className="text-lg font-semibold text-gray-200 mb-3">Persona & Giọng điệu</h2>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="role-description" className="block text-sm font-medium text-gray-300 mb-1">Mô tả Vai trò</label>
                            <textarea
                                id="role-description"
                                value={config.roleDescription}
                                onChange={(e) => handleInputChange('roleDescription', e.target.value)}
                                className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-primary focus:border-brand-primary text-gray-200 resize-none"
                                placeholder="Ví dụ: một nhân viên bán hàng đẳng cấp thế giới cho một công ty xe điện sang trọng..."
                                rows={3}
                            />
                        </div>
                        <div>
                            <label htmlFor="tone-of-voice" className="block text-sm font-medium text-gray-300 mb-1">Giọng điệu</label>
                            <select
                                id="tone-of-voice"
                                value={config.tone}
                                onChange={(e) => handleInputChange('tone', e.target.value as ToneOfVoice)}
                                className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-primary focus:border-brand-primary text-gray-200"
                            >
                                <option>Chuyên nghiệp</option>
                                <option>Thân thiện</option>
                                <option>Nhiệt tình</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Knowledge Base Section */}
                <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                     <h2 className="text-lg font-semibold text-gray-200 mb-3">Cơ sở Kiến thức</h2>
                     <label htmlFor="knowledge-base" className="block text-sm font-medium text-gray-400 mb-2">Cung cấp thông tin chi tiết về sản phẩm, thông số kỹ thuật, FAQ, v.v. để chatbot trả lời các câu hỏi của khách hàng.</label>
                     <textarea
                        id="knowledge-base"
                        value={config.knowledgeBase}
                        onChange={(e) => handleInputChange('knowledgeBase', e.target.value)}
                        className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-primary focus:border-brand-primary text-gray-200 resize-none font-mono text-sm"
                        placeholder="Dán thông tin sản phẩm tại đây. Ví dụ:&#10;- Mẫu xe: Aura Sphere, Phạm vi: 600km, Sạc: 30 phút (80%)&#10;- Mẫu xe: Aura Beam, ..."
                        rows={10}
                    />
                </div>
                
                {/* Abbreviations Section */}
                <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                     <h2 className="text-lg font-semibold text-gray-200 mb-3">Từ viết tắt & Thuật ngữ</h2>
                     <label htmlFor="abbreviations" className="block text-sm font-medium text-gray-400 mb-2">Liệt kê các từ viết tắt trong ngành và định nghĩa của chúng để chatbot hiểu được thuật ngữ của khách hàng.</label>
                     <textarea
                        id="abbreviations"
                        value={config.abbreviations}
                        onChange={(e) => handleInputChange('abbreviations', e.target.value)}
                        className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-primary focus:border-brand-primary text-gray-200 resize-none font-mono text-sm"
                        placeholder="Định dạng: TỪ VIẾT TẮT: Định nghĩa đầy đủ&#10;Ví dụ:&#10;- AWD: Dẫn động bốn bánh (All-Wheel Drive)&#10;- km/h: Kilômét trên giờ"
                        rows={5}
                    />
                </div>

                 {/* Objectives & Rules Section */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                        <h2 className="text-lg font-semibold text-gray-200 mb-3">Mục tiêu Chính</h2>
                        <label htmlFor="objectives" className="block text-sm font-medium text-gray-400 mb-2">Liệt kê các hành động chính mà chatbot nên hướng tới.</label>
                         <textarea
                            id="objectives"
                            value={config.objectives}
                            onChange={(e) => handleInputChange('objectives', e.target.value)}
                            className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-primary focus:border-brand-primary text-gray-200 resize-none"
                            placeholder="- Hướng dẫn người dùng đặt lịch lái thử.&#10;- Thu thập email của khách hàng tiềm năng."
                            rows={5}
                        />
                    </div>
                    <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                        <h2 className="text-lg font-semibold text-gray-200 mb-3">Quy tắc & Hạn chế</h2>
                        <label htmlFor="rules" className="block text-sm font-medium text-gray-400 mb-2">Đặt ra các giới hạn về những gì chatbot được và không được làm.</label>
                        <textarea
                            id="rules"
                            value={config.rules}
                            onChange={(e) => handleInputChange('rules', e.target.value)}
                            className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-primary focus:border-brand-primary text-gray-200 resize-none"
                            placeholder="- Không bao giờ bịa đặt thông tin.&#10;- Không bình luận về các thương hiệu cạnh tranh."
                            rows={5}
                        />
                    </div>
                </div>

            </div>
             <div className="mt-6 pt-4 border-t border-gray-700 flex justify-end items-center gap-4">
                 {saved && <span className="text-green-400 transition-opacity duration-300">Đã lưu!</span>}
                <button 
                    onClick={handleSave}
                    className="bg-brand-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-brand-secondary transition-colors"
                >
                    Lưu và Đặt lại Chat
                </button>
            </div>
        </div>
    );
};

export default TuningPanel;