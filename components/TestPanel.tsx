import React, { useState } from 'react';
import { TestCase, TestResult } from '../types';
import { PlusIcon, TrashIcon } from './Icons';

interface TestPanelProps {
    testCases: TestCase[];
    testResults: Record<string, TestResult>;
    onRunTest: (testCaseId: string) => void;
    onAddTestCase: (question: string) => void;
    onDeleteTestCase: (testCaseId: string) => void;
}

const TestPanel: React.FC<TestPanelProps> = ({ testCases, testResults, onRunTest, onAddTestCase, onDeleteTestCase }) => {
    const [newQuestion, setNewQuestion] = useState('');

    const handleAdd = () => {
        if (newQuestion.trim()) {
            onAddTestCase(newQuestion.trim());
            setNewQuestion('');
        }
    };
    
    return (
        <div className="p-6 h-full flex flex-col">
            <header className="pb-4 border-b border-gray-700">
                <h1 className="text-xl font-bold text-gray-100">Kiểm tra Chatbot</h1>
                <p className="text-sm text-gray-400 mt-1">Thêm các trường hợp kiểm tra và chạy chúng với persona hiện tại của agent để xem nó phản hồi như thế nào.</p>
            </header>
            
            <div className="mt-6 flex flex-col gap-4">
                <h2 className="text-lg font-semibold text-gray-200">Thêm Trường hợp Kiểm tra Mới</h2>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newQuestion}
                        onChange={(e) => setNewQuestion(e.target.value)}
                        placeholder="Nhập câu hỏi kiểm tra..."
                        className="flex-1 p-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary text-gray-200"
                    />
                    <button onClick={handleAdd} className="bg-brand-primary p-2 rounded-lg text-white hover:bg-brand-secondary transition-colors">
                        <PlusIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="mt-6 flex-1 overflow-y-auto pr-2">
                <h2 className="text-lg font-semibold text-gray-200 mb-4">Các trường hợp Kiểm tra</h2>
                <div className="space-y-4">
                    {testCases.map(tc => (
                        <div key={tc.id} className="bg-gray-800 p-4 rounded-lg">
                            <div className="flex justify-between items-start">
                                <p className="text-gray-300 font-medium">{tc.question}</p>
                                <div className="flex gap-2">
                                    <button onClick={() => onRunTest(tc.id)} disabled={testResults[tc.id]?.isLoading} className="bg-brand-secondary text-white text-sm font-bold py-1 px-3 rounded-md hover:bg-purple-500 transition-colors disabled:bg-gray-600">
                                        {testResults[tc.id]?.isLoading ? 'Đang chạy...' : 'Chạy'}
                                    </button>
                                     <button onClick={() => onDeleteTestCase(tc.id)} className="text-gray-500 hover:text-red-500 transition-colors">
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                            {testResults[tc.id] && (
                                <div className="mt-3 pt-3 border-t border-gray-700">
                                    {testResults[tc.id].isLoading ? (
                                        <p className="text-gray-400 italic">Đang tạo phản hồi...</p>
                                    ) : (
                                        <p className="text-gray-200 whitespace-pre-wrap">{testResults[tc.id].answer}</p>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                    {testCases.length === 0 && <p className="text-gray-500 text-center">Chưa có trường hợp kiểm tra nào. Thêm một cái ở trên để bắt đầu.</p>}
                </div>
            </div>
        </div>
    );
};

export default TestPanel;