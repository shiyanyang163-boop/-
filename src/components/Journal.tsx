import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Moon,
  Scale,
  Flame,
  Trash2,
  Edit3,
  Camera,
} from "lucide-react";
import { format, addDays, subDays, isToday } from "date-fns";
import { motion, AnimatePresence } from "motion/react";
import {
  getDailyData,
  updateDailyRecord,
  deleteMeal,
  DailyRecord,
  Meal,
} from "../lib/api";
import AddMealModal from "./AddMealModal";

export default function Journal() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [record, setRecord] = useState<DailyRecord | null>(null);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [direction, setDirection] = useState(0);

  const dateStr = format(currentDate, "yyyy-MM-dd");

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const data = await getDailyData(dateStr);
      setRecord(data.record);
      setMeals(data.meals);
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [dateStr]);

  const handlePrevDay = () => {
    setDirection(-1);
    setCurrentDate(subDays(currentDate, 1));
  };

  const handleNextDay = () => {
    setDirection(1);
    setCurrentDate(addDays(currentDate, 1));
  };

  const handleUpdateSleep = async (minutes: number) => {
    await updateDailyRecord(dateStr, { sleep_minutes: minutes });
    fetchData();
  };

  const handleUpdateWeight = async (weight: number) => {
    await updateDailyRecord(dateStr, { weight });
    fetchData();
  };

  const handleDeleteMeal = async (id: number) => {
    if (confirm("Are you sure you want to delete this entry?")) {
      await deleteMeal(id);
      fetchData();
    }
  };

  const totalCalories = meals.reduce(
    (sum, meal) => sum + (meal.calories || 0),
    0,
  );

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
    }),
  };

  return (
    <div className="flex flex-col h-full bg-[#fdfbf7] relative overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-dashed border-gray-300 bg-[#fdfbf7] z-10 sticky top-0">
        <button
          onClick={handlePrevDay}
          className="p-2 rounded-full hover:bg-gray-200 text-gray-600"
        >
          <ChevronLeft size={24} />
        </button>
        <div className="text-center">
          <h1 className="text-lg font-bold text-[#2c2c2c]">
            {format(currentDate, "yyyy年M月d日")}
          </h1>
          <p className="text-xs text-gray-500 font-medium tracking-wider uppercase">
            {isToday(currentDate) ? "(今天)" : format(currentDate, "EEEE")}
          </p>
        </div>
        <button
          onClick={handleNextDay}
          className="p-2 rounded-full hover:bg-gray-200 text-gray-600"
        >
          <ChevronRight size={24} />
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto relative journal-bg">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={dateStr}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="absolute w-full p-4 pb-24 min-h-full"
          >
            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-3 mb-8">
              <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
                <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center mb-2">
                  <Flame size={16} />
                </div>
                <span className="text-xl font-mono font-bold text-[#2c2c2c]">
                  {totalCalories}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mt-1">
                  摄入KCAL
                </span>
              </div>

              <div
                className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-50"
                onClick={() => {
                  const val = prompt(
                    "输入睡眠时长 (分钟):",
                    record?.sleep_minutes?.toString() || "480",
                  );
                  if (val && !isNaN(parseInt(val)))
                    handleUpdateSleep(parseInt(val));
                }}
              >
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-500 flex items-center justify-center mb-2">
                  <Moon size={16} />
                </div>
                <span className="text-xl font-mono font-bold text-[#2c2c2c]">
                  {record?.sleep_minutes
                    ? `${Math.floor(record.sleep_minutes / 60)}h${record.sleep_minutes % 60}m`
                    : "--"}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mt-1">
                  睡眠
                </span>
              </div>

              <div
                className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-50"
                onClick={() => {
                  const val = prompt(
                    "输入体重 (kg):",
                    record?.weight?.toString() || "65.0",
                  );
                  if (val && !isNaN(parseFloat(val)))
                    handleUpdateWeight(parseFloat(val));
                }}
              >
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-500 flex items-center justify-center mb-2">
                  <Scale size={16} />
                </div>
                <span className="text-xl font-mono font-bold text-[#2c2c2c]">
                  {record?.weight ? `${record.weight}kg` : "--"}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mt-1">
                  体重
                </span>
              </div>
            </div>

            {/* Timeline */}
            <div className="space-y-6">
              {meals.length === 0 && !isLoading ? (
                <div className="text-center py-12 text-gray-400 font-hand text-xl">
                  今天还没有记录哦，点击下方按钮添加吧~
                </div>
              ) : (
                meals.map((meal, index) => (
                  <div key={meal.id} className="relative pl-6">
                    {/* Timeline line */}
                    {index !== meals.length - 1 && (
                      <div className="absolute left-[11px] top-8 bottom-[-24px] w-px bg-dashed border-l-2 border-dashed border-gray-300"></div>
                    )}
                    {/* Timeline dot */}
                    <div className="absolute left-0 top-1.5 w-6 h-6 rounded-full bg-[#fdfbf7] border-2 border-[#d97757] flex items-center justify-center z-10">
                      <div className="w-2 h-2 rounded-full bg-[#d97757]"></div>
                    </div>

                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[#d97757]">
                          {meal.time}
                        </span>
                        <span className="text-xs font-bold uppercase tracking-wider text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                          {meal.type}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDeleteMeal(meal.id)}
                          className="text-gray-400 hover:text-red-500 p-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 flex gap-4">
                      {meal.image_url ? (
                        <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100 border border-gray-200">
                          <img
                            src={meal.image_url}
                            alt="Meal"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-24 h-24 rounded-xl flex-shrink-0 bg-gray-50 border border-dashed border-gray-300 flex items-center justify-center text-gray-400">
                          <Camera size={24} />
                        </div>
                      )}
                      <div className="flex flex-col justify-between flex-1 py-1">
                        <p className="font-hand text-xl text-[#2c2c2c] leading-tight">
                          "{meal.description || "没有描述"}"
                        </p>
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-dashed border-gray-200">
                          <span className="text-xs text-gray-500 font-medium">
                            估算:
                          </span>
                          <span className="font-mono font-bold text-[#d97757]">
                            {meal.calories} kcal
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}

              {/* AI Insight (Mocked for now) */}
              {meals.length > 0 && (
                <div className="mt-8 bg-indigo-50/50 rounded-2xl p-4 border border-indigo-100 flex gap-3">
                  <div className="text-indigo-400 mt-1">✨</div>
                  <p className="font-hand text-lg text-indigo-900">
                    AI:
                    今天的饮食看起来很均衡，继续保持哦！轻盈的晚餐对睡眠很有帮助。
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="absolute bottom-20 right-6 w-14 h-14 bg-[#d97757] text-white rounded-full shadow-lg flex items-center justify-center hover:bg-[#c66546] hover:scale-105 transition-all z-20"
      >
        <Plus size={28} />
      </button>

      {/* Add Meal Modal */}
      {isModalOpen && (
        <AddMealModal
          date={dateStr}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => {
            setIsModalOpen(false);
            fetchData();
          }}
        />
      )}
    </div>
  );
}
