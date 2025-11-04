import React, { useState, useEffect } from 'react';
import { Message, TestCase, TestResult, TuningConfig } from './types';
import ChatWindow from './components/ChatWindow';
import TuningPanel from './components/TuningPanel';
import TestPanel from './components/TestPanel';
import { ChatIcon, SettingsIcon, TestIcon } from './components/Icons';
import { getShopTuningConfig, updateShopTuningConfig, sendMessage, runTest } from './api';

// ID của cửa hàng hiện tại, trong ứng dụng thực tế sẽ được lấy từ URL hoặc context
const CURRENT_SHOP_ID = 'shop_123';

const App: React.FC = () => {
    const [view, setView] = useState<'chat' | 'tune' | 'test'>('chat');
    const [tuningConfig, setTuningConfig] = useState<TuningConfig | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [testCases, setTestCases] = useState<TestCase[]>([
      { id: '1', question: 'Phạm vi hoạt động của Aura Sphere là bao nhiêu?' },
      { id: '2', question: 'Cho tôi biết về các tính năng tự lái.' },
      { id: '3', question: 'Cho tôi xem ảnh của Aura Sphere.' },
      { id: '4', question: 'Aura Sphere có phiên bản AWD không?' },
    ]);
    const [testResults, setTestResults] = useState<Record<string, TestResult>>({});

    // Tải cấu hình của cửa hàng khi ứng dụng khởi động
    useEffect(() => {
        setIsLoading(true);
        getShopTuningConfig(CURRENT_SHOP_ID)
            .then(config => {
                setTuningConfig(config);
            })
            .catch(error => {
                console.error("Không thể tải cấu hình cửa hàng:", error);
                alert("Lỗi: Không thể tải cấu hình của cửa hàng.");
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, []);

    const handleSendMessage = async (text: string) => {
        const userMessage: Message = { id: Date.now().toString(), role: 'user', text };
        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);

        try {
            // Gọi hàm API để gửi tin nhắn
            const stream = sendMessage(CURRENT_SHOP_ID, text);
            
            let modelResponseText = '';
            const modelMessageId = (Date.now() + 1).toString();
            
            // Thêm một tin nhắn rỗng của model để cập nhật nội dung stream
            setMessages(prev => [...prev, { id: modelMessageId, role: 'model', text: '' }]);

            // Lặp qua stream và cập nhật giao diện
            for await (const chunk of stream) {
                modelResponseText += chunk;
                setMessages(prev => prev.map(msg => 
                    msg.id === modelMessageId ? { ...msg, text: modelResponseText } : msg
                ));
            }
        } catch (error) {
            console.error("Lỗi khi gửi tin nhắn:", error);
            const errorMessage: Message = { id: Date.now().toString(), role: 'model', text: 'Xin lỗi, tôi đã gặp lỗi. Vui lòng thử lại.' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSaveTuning = async (newConfig: TuningConfig) => {
        try {
            // Gọi API để cập nhật cấu hình
            await updateShopTuningConfig(CURRENT_SHOP_ID, newConfig);
            setTuningConfig(newConfig);
            // Đặt lại cuộc trò chuyện trên giao diện vì backend đã làm điều tương tự
            setMessages([]);
            // Chuyển về màn hình chat để thấy hiệu quả
            setView('chat');
        } catch (error) {
            console.error("Không thể lưu cấu hình:", error);
            alert("Lỗi: Không thể lưu cấu hình.");
        }
    };

    const handleRunTest = async (testCaseId: string) => {
        const testCase = testCases.find(tc => tc.id === testCaseId);
        if (!testCase) return;

        setTestResults(prev => ({ ...prev, [testCaseId]: { answer: '', isLoading: true } }));
        
        try {
            // Gọi API để chạy kiểm tra
            const answer = await runTest(CURRENT_SHOP_ID, testCase.question);
            setTestResults(prev => ({ ...prev, [testCaseId]: { answer, isLoading: false } }));
        } catch (error) {
            console.error(`Lỗi khi chạy trường hợp kiểm tra ${testCaseId}:`, error);
            setTestResults(prev => ({ ...prev, [testCaseId]: { answer: 'Lỗi: Không thể nhận được phản hồi.', isLoading: false } }));
        }
    };

    const handleAddTestCase = (question: string) => {
        const newTestCase: TestCase = { id: Date.now().toString(), question };
        setTestCases(prev => [...prev, newTestCase]);
    };

    const handleDeleteTestCase = (testCaseId: string) => {
        setTestCases(prev => prev.filter(tc => tc.id !== testCaseId));
        const newResults = { ...testResults };
        delete newResults[testCaseId];
        setTestResults(newResults);
    };

    const NavButton: React.FC<{
        targetView: 'chat' | 'tune' | 'test',
        label: string,
        children: React.ReactNode
    }> = ({ targetView, label, children }) => (
        <button
            onClick={() => setView(targetView)}
            className={`flex flex-col md:flex-row items-center justify-center md:justify-start gap-2 md:gap-4 p-3 rounded-lg w-full transition-colors ${
                view === targetView ? 'bg-brand-primary text-white' : 'hover:bg-gray-700'
            }`}
            aria-label={label}
        >
            {children}
            <span className="text-xs md:text-base hidden md:block">{label}</span>
        </button>
    );

    if (!tuningConfig) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-900 text-white">
                <div className="flex items-center gap-2">
                    <span className="w-4 h-4 bg-brand-primary rounded-full animate-pulse"></span>
                    <span>Đang tải cấu hình...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen font-sans">
            <nav className="w-16 md:w-64 bg-gray-800 p-2 md:p-4 flex flex-col gap-4 border-r border-gray-700">
                <div className="flex items-center gap-2 justify-center md:justify-start mb-4">
                    <img src="https://www.gstatic.com/devrel-devsite/v1389510cff39343387802a45013b9b9a67a64e26a2731c210f63c77464a382b6/gemini/images/gemini-logo.svg" alt="Gemini Logo" className="w-8 h-8"/>
                    <h1 className="text-lg font-bold hidden md:block">Trợ lý Bán hàng</h1>
                </div>
                <NavButton targetView="chat" label="Trò chuyện">
                    <ChatIcon className="w-6 h-6"/>
                </NavButton>
                <NavButton targetView="tune" label="Tinh chỉnh">
                    <SettingsIcon className="w-6 h-6"/>
                </NavButton>
                <NavButton targetView="test" label="Kiểm tra">
                    <TestIcon className="w-6 h-6"/>
                </NavButton>
            </nav>
            <main className="flex-1 bg-gray-900 overflow-hidden">
                {view === 'chat' && <ChatWindow messages={messages} onSendMessage={handleSendMessage} isLoading={isLoading} />}
                {view === 'tune' && <TuningPanel initialConfig={tuningConfig} onSave={handleSaveTuning} />}
                {view === 'test' && <TestPanel testCases={testCases} testResults={testResults} onRunTest={handleRunTest} onAddTestCase={handleAddTestCase} onDeleteTestCase={handleDeleteTestCase} />}
            </main>
        </div>
    );
};

export default App;
