import React from 'react';
import { Download, Upload, Shield, Database, Smartphone } from 'lucide-react';

export default function Settings() {
  return (
    <div className="p-4 bg-[#fdfbf7] min-h-full pb-24 journal-bg">
      <h2 className="text-2xl font-hand font-bold text-[#2c2c2c] mb-6 border-b border-dashed border-gray-300 pb-2">
        设置与数据
      </h2>

      <div className="space-y-6">
        {/* Privacy Section */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Shield size={20} />
            </div>
            <div>
              <h3 className="font-bold text-[#2c2c2c]">本地优先隐私保护</h3>
              <p className="text-xs text-gray-500">您的数据仅保存在本地设备</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed font-hand text-lg">
            除调用 AI 识别图片外，所有饮食、睡眠、体重记录及照片均存储在本地 SQLite 数据库中，不上传任何第三方云端。
          </p>
        </div>

        {/* Data Management */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-bold text-[#2c2c2c] mb-4 flex items-center gap-2">
            <Database size={18} className="text-gray-400" /> 数据管理
          </h3>
          
          <div className="space-y-3">
            <button className="w-full py-3 px-4 bg-gray-50 hover:bg-gray-100 rounded-xl flex items-center justify-between text-sm font-medium text-gray-700 transition-colors border border-gray-200">
              <span className="flex items-center gap-2"><Download size={16} /> 导出为 Excel</span>
              <span className="text-xs text-gray-400">备份数据</span>
            </button>
            <button className="w-full py-3 px-4 bg-gray-50 hover:bg-gray-100 rounded-xl flex items-center justify-between text-sm font-medium text-gray-700 transition-colors border border-gray-200">
              <span className="flex items-center gap-2"><Upload size={16} /> 导入数据</span>
              <span className="text-xs text-gray-400">从备份恢复</span>
            </button>
          </div>
        </div>

        {/* Integrations */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-bold text-[#2c2c2c] mb-4 flex items-center gap-2">
            <Smartphone size={18} className="text-gray-400" /> 设备同步
          </h3>
          
          <div className="flex items-center justify-between py-2 border-b border-dashed border-gray-200">
            <div>
              <p className="font-medium text-sm text-[#2c2c2c]">华为运动健康</p>
              <p className="text-xs text-gray-500">自动同步睡眠数据</p>
            </div>
            <div className="w-10 h-6 bg-gray-200 rounded-full relative cursor-pointer">
              <div className="w-4 h-4 bg-white rounded-full absolute left-1 top-1 shadow-sm"></div>
            </div>
          </div>
          
          <div className="flex items-center justify-between py-2 mt-2">
            <div>
              <p className="font-medium text-sm text-[#2c2c2c]">Apple Health</p>
              <p className="text-xs text-gray-500">自动同步体重数据</p>
            </div>
            <div className="w-10 h-6 bg-emerald-500 rounded-full relative cursor-pointer">
              <div className="w-4 h-4 bg-white rounded-full absolute right-1 top-1 shadow-sm"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
