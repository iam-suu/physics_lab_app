import React, { useState } from 'react';
import { StageId, MeasurementData, Language, StudentProfile } from './types';
import { analyzeOscilloscopeImage, validateAnswer, validateMeasurements } from './services/geminiService';
import { apiService } from './services/apiService';
import { StageIndicator } from './components/StageIndicator';
import { ImageUploader } from './components/ImageUploader';

const translations = {
  zh: {
    title: "示波器与GBF实验助手",
    subtitle: "Gemini 3 Pro",
    loginTitle: "学生登录",
    nameLabel: "姓名",
    idLabel: "学号",
    loginBtn: "进入课堂",
    introTitle: "示波器 & GBF 实验",
    introDesc: "欢迎同学。本智能助手将指导你完成三角波设置、触发参数理解以及RC电路阶跃响应的测量。",
    startBtn: "开始实验",
    stage1Title: "阶段 1: 三角波",
    stage1Task: "任务：设置示波器（情况4）并拍摄屏幕照片。",
    stage1List: ["波形: 三角波", "峰峰值: 4V, 偏移: 1V", "频率: 2kHz", "刻度: 1.00V/div, 100μs/div"],
    uploadLabel: "点击拍摄/上传",
    analyzing: "正在分析波形...",
    stage2Title: "阶段 2: 理解参数",
    q1: "情况1和情况2的区别？",
    q2: "情况1和情况3的区别？",
    q3: "为何情况5和6无法同步？",
    checkBtn: "检查答案",
    checking: "正在检查...",
    stage3Title: "阶段 3: RC电路",
    stage3Desc: "搭建RC电路。将电源改为DC阶跃。观察充放电曲线。",
    stage3Task: "任务：捕捉阶跃响应（最佳采集）。",
    stage3Label: "点击拍摄/上传",
    stage3Q: "哪种采集设置最好？",
    stage4Title: "阶段 4: 测量",
    stage4Desc: "使用光标测量 Δt。输入电阻值 R。计算电容 C。",
    submitBtn: "提交结果",
    verifying: "正在验证...",
    completedTitle: "实验完成！",
    completedDesc: "你已成功掌握GBF和示波器的使用。数据已上传。",
    restart: "重新开始",
    nextStage: "下一阶段 →",
    feedbackSuccess: "回答正确！",
    feedbackError: "请检查并重试。",
    q1Place: "区别在于...",
    q3Place: "因为...",
    dt: "Δt (秒)",
    r: "R (欧姆)",
    c: "计算出的 C (法拉)",
    acqCorrect: "正确。采集2是最好的。",
    acqLabel1: "采集 1",
    acqLabel2: "采集 2",
    acqLabel3: "采集 3",
    resetTitle: "重新开始？",
    resetConfirm: "确定要重新开始实验吗？当前进度将丢失。",
    resetTooltip: "重置实验",
    cancel: "取消",
    confirm: "确定",
    loginError: "请输入姓名和学号"
  },
  fr: {
    title: "Assistant TP Oscilloscope",
    subtitle: "Gemini 3 Pro",
    loginTitle: "Connexion Étudiant",
    nameLabel: "Nom",
    idLabel: "Numéro Étudiant",
    loginBtn: "Entrer",
    introTitle: "TP Oscilloscope & GBF",
    introDesc: "Bienvenue. Cet assistant intelligent vous guidera pour régler une onde triangulaire, comprendre le déclenchement (trigger) et mesurer la réponse indicielle d'un circuit RC.",
    startBtn: "Commencer l'expérience",
    stage1Title: "Étape 1: Onde Triangulaire",
    stage1Task: "Tâche : Réglez l'oscilloscope (Cas 4) et prenez une photo de l'écran.",
    stage1List: ["Forme: Triangle", "Vpp: 4V, Offset: 1V", "Fréq: 2kHz", "Échelle: 1.00V/div, 100μs/div"],
    uploadLabel: "Prendre une photo",
    analyzing: "Analyse en cours...",
    stage2Title: "Étape 2: Compréhension des Paramètres",
    q1: "Différence entre Cas 1 et 2 ?",
    q2: "Différence entre Cas 1 et 3 ?",
    q3: "Pourquoi les cas 5 et 6 ne synchronisent pas ?",
    checkBtn: "Vérifier les réponses",
    checking: "Vérification...",
    stage3Title: "Étape 3: Circuit RC",
    stage3Desc: "Montez le circuit RC. Passez l'alim en échelon DC. Observez la courbe de charge/décharge.",
    stage3Task: "Tâche : Capturez la réponse indicielle (Meilleure acquisition).",
    stage3Label: "Prendre une photo",
    stage3Q: "Quelle acquisition était la meilleure ?",
    stage4Title: "Étape 4: Mesures",
    stage4Desc: "Utilisez les curseurs pour mesurer Δt. Entrez R. Calculez C.",
    submitBtn: "Soumettre les résultats",
    verifying: "Vérification...",
    completedTitle: "TP Terminé !",
    completedDesc: "Vous avez démontré votre maîtrise du GBF et de l'Oscilloscope. Données envoyées.",
    restart: "Recommencer",
    nextStage: "Étape Suivante →",
    feedbackSuccess: "Excellent !",
    feedbackError: "Vérifiez vos réglages.",
    q1Place: "La différence est...",
    q3Place: "Parce que...",
    dt: "Δt (secondes)",
    r: "R (Ohms)",
    c: "C calculé (Farads)",
    acqCorrect: "Correct. L'acquisition 2 est la meilleure.",
    acqLabel1: "Acq 1",
    acqLabel2: "Acq 2",
    acqLabel3: "Acq 3",
    resetTitle: "Recommencer ?",
    resetConfirm: "Voulez-vous vraiment recommencer ? Les progrès actuels seront perdus.",
    resetTooltip: "Réinitialiser",
    cancel: "Annuler",
    confirm: "Confirmer",
    loginError: "Veuillez entrer votre nom et numéro"
  }
};

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('zh');
  const t = translations[lang];

  const [stage, setStage] = useState<StageId>(StageId.Login);
  const [student, setStudent] = useState<StudentProfile>({ name: '', studentId: '' });
  
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<'success' | 'error' | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);
  
  // Chat State for Stage 2
  const [q1Answer, setQ1Answer] = useState('');
  const [q2Answer, setQ2Answer] = useState('');
  const [q3Answer, setQ3Answer] = useState('');

  // Measurement State for Stage 4
  const [measurements, setMeasurements] = useState<MeasurementData>({ dt: '', R: '', C: '' });
  
  // Key to force re-render components on reset
  const [resetKey, setResetKey] = useState(0);

  const confirmRestart = () => {
    setQ1Answer('');
    setQ2Answer('');
    setQ3Answer('');
    setMeasurements({ dt: '', R: '', C: '' });
    setFeedback(null);
    setFeedbackType(null);
    setStage(StageId.Intro); // Reset to Intro, not Login
    setResetKey(prev => prev + 1);
    setShowResetModal(false);
  };

  const handleLogin = async () => {
    if (!student.name || !student.studentId) {
      alert(t.loginError);
      return;
    }
    setLoading(true);
    await apiService.login(student);
    setLoading(false);
    setStage(StageId.Intro);
  };

  const handleWaveformUpload = async (base64Image: string, mimeType: string, isStage3: boolean = false) => {
    setLoading(true);
    setFeedback(null);
    
    const context = isStage3 
      ? "Stage 3: Exponential decay step response. Look for curved charging/discharging signal." 
      : "Stage 1: Triangle wave, 4Vpp, 1V offset, 2kHz, 100us timebase, 1V vertical scale.";

    const result = await analyzeOscilloscopeImage(base64Image, mimeType, context, lang);
    
    // Send data to backend regardless of result, so teacher can see attempts
    await apiService.submitImage(student.studentId, isStage3 ? StageId.Stage3_Circuit : StageId.Stage1_Waveform, base64Image, result.passed, result.feedback);

    setLoading(false);
    if (result.passed) {
      setFeedbackType('success');
      setFeedback(result.feedback || t.feedbackSuccess);
    } else {
      setFeedbackType('error');
      setFeedback(result.feedback || t.feedbackError);
    }
  };

  const handleStage2Submit = async () => {
    setLoading(true);
    setFeedback(null);
    
    // Validation logic (simplified for parallel execution)
    const [r1, r2, r3] = await Promise.all([
      validateAnswer("Difference between Case 1 and 2?", q1Answer, "level or niveau or offset", lang),
      validateAnswer("Difference between Case 1 and 3?", q2Answer, "pente or slope or frequency", lang),
      validateAnswer("Why can't cases 5 and 6 sync?", q3Answer, "trigger level outside signal or niveaux hors cadre", lang)
    ]);

    const allCorrect = r1.correct && r2.correct && r3.correct;
    let combinedFeedback = "";

    if (!r1.correct) combinedFeedback += `Q1: ${r1.response}\n`;
    if (!r2.correct) combinedFeedback += `Q2: ${r2.response}\n`;
    if (!r3.correct) combinedFeedback += `Q3: ${r3.response}\n`;

    // Submit answers
    await apiService.submitAnswers(student.studentId, StageId.Stage2_Questions, {
      q1: q1Answer,
      q2: q2Answer,
      q3: q3Answer
    });

    setLoading(false);

    if (allCorrect) {
      setFeedbackType('success');
      setFeedback(t.feedbackSuccess);
    } else {
      setFeedbackType('error');
      setFeedback(combinedFeedback);
    }
  };

  const handleMeasurementsSubmit = async () => {
    setLoading(true);
    const result = await validateMeasurements(measurements, lang);
    
    await apiService.submitMeasurements(student.studentId, measurements, result.correct);

    setLoading(false);
    
    if (result.correct) {
      setFeedbackType('success');
      setFeedback(result.feedback);
      setStage(StageId.Completed);
    } else {
      setFeedbackType('error');
      setFeedback(result.feedback);
    }
  };

  const renderContent = () => {
    switch (stage) {
      case StageId.Login:
        return (
          <div className="flex flex-col items-center justify-center h-[80vh] p-6 space-y-6">
             <div className="w-full max-w-sm bg-white p-6 rounded-xl shadow-md border border-indigo-100">
               <h1 className="text-2xl font-bold text-indigo-700 text-center mb-6">{t.loginTitle}</h1>
               <div className="space-y-4">
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">{t.nameLabel}</label>
                   <input 
                     type="text" 
                     className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500"
                     value={student.name}
                     onChange={(e) => setStudent({...student, name: e.target.value})}
                   />
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">{t.idLabel}</label>
                   <input 
                     type="text" 
                     className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500"
                     value={student.studentId}
                     onChange={(e) => setStudent({...student, studentId: e.target.value})}
                   />
                 </div>
                 <button 
                  onClick={handleLogin}
                  disabled={loading}
                  className="w-full py-2 bg-indigo-600 text-white rounded font-medium hover:bg-indigo-700"
                 >
                   {loading ? "..." : t.loginBtn}
                 </button>
               </div>
             </div>
          </div>
        );

      case StageId.Intro:
        return (
          <div className="flex flex-col items-center justify-center h-[80vh] p-6 text-center space-y-6">
            <h1 className="text-3xl font-bold text-indigo-700">{t.introTitle}</h1>
            <p className="text-gray-600 max-w-md">
              {t.introDesc}
            </p>
            <p className="text-sm text-gray-500">
              User: {student.name} ({student.studentId})
            </p>
            <button 
              onClick={() => setStage(StageId.Stage1_Waveform)}
              className="px-8 py-3 bg-indigo-600 text-white rounded-full font-semibold shadow-lg hover:bg-indigo-700 transition"
            >
              {t.startBtn}
            </button>
          </div>
        );

      case StageId.Stage1_Waveform:
        return (
          <div className="p-4 space-y-6">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-indigo-100">
              <h2 className="text-xl font-bold text-gray-800 mb-2">{t.stage1Title}</h2>
              <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside mb-4">
                {t.stage1List.map((item, idx) => <li key={idx}>{item}</li>)}
              </ul>
              <div className="bg-blue-50 p-3 rounded text-blue-800 text-sm mb-4">
                {t.stage1Task}
              </div>
              <ImageUploader 
                key={`s1-${resetKey}`}
                onImageSelected={(b64, mime) => handleWaveformUpload(b64, mime, false)} 
                isLoading={loading} 
                label={t.uploadLabel}
              />
            </div>
          </div>
        );

      case StageId.Stage2_Questions:
        return (
          <div className="p-4 space-y-6">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-indigo-100">
              <h2 className="text-xl font-bold text-gray-800 mb-4">{t.stage2Title}</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.q1}</label>
                  <input 
                    type="text" 
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder={t.q1Place}
                    value={q1Answer}
                    onChange={(e) => setQ1Answer(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.q2}</label>
                  <input 
                    type="text" 
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder={t.q1Place}
                    value={q2Answer}
                    onChange={(e) => setQ2Answer(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.q3}</label>
                  <input 
                    type="text" 
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder={t.q3Place}
                    value={q3Answer}
                    onChange={(e) => setQ3Answer(e.target.value)}
                  />
                </div>
                <button 
                  onClick={handleStage2Submit}
                  disabled={loading}
                  className="w-full py-2 bg-indigo-600 text-white rounded font-medium hover:bg-indigo-700 disabled:opacity-50"
                >
                  {loading ? t.checking : t.checkBtn}
                </button>
              </div>
            </div>
          </div>
        );

      case StageId.Stage3_Circuit:
        return (
          <div className="p-4 space-y-6">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-indigo-100">
              <h2 className="text-xl font-bold text-gray-800 mb-2">{t.stage3Title}</h2>
              <p className="text-sm text-gray-600 mb-4">
                {t.stage3Desc}
              </p>
              <div className="bg-blue-50 p-3 rounded text-blue-800 text-sm mb-4">
                {t.stage3Task}
              </div>
              <ImageUploader 
                key={`s3-${resetKey}`}
                onImageSelected={(b64, mime) => handleWaveformUpload(b64, mime, true)} 
                isLoading={loading} 
                label={t.stage3Label}
              />
            </div>
            
            {/* Quick check for question 8 from PDF */}
            {feedbackType === 'success' && (
               <div className="bg-white p-4 rounded-xl shadow-sm border border-indigo-100">
                 <p className="text-sm font-bold text-gray-700">{t.stage3Q}</p>
                 <div className="mt-2 flex gap-2">
                   <button className="px-3 py-1 bg-gray-100 rounded text-sm hover:bg-gray-200">{t.acqLabel1}</button>
                   <button 
                      className="px-3 py-1 bg-gray-100 rounded text-sm hover:bg-green-200"
                      onClick={() => setFeedback(t.acqCorrect)}
                   >
                     {t.acqLabel2}
                   </button>
                   <button className="px-3 py-1 bg-gray-100 rounded text-sm hover:bg-gray-200">{t.acqLabel3}</button>
                 </div>
               </div>
            )}
          </div>
        );

      case StageId.Stage4_Measurements:
        return (
          <div className="p-4 space-y-6">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-indigo-100">
              <h2 className="text-xl font-bold text-gray-800 mb-4">{t.stage4Title}</h2>
              <p className="text-sm text-gray-600 mb-4">
                {t.stage4Desc}
              </p>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t.dt}</label>
                  <input 
                    type="number" 
                    step="0.000001"
                    className="w-full p-2 border rounded"
                    value={measurements.dt}
                    onChange={(e) => setMeasurements({...measurements, dt: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t.r}</label>
                  <input 
                    type="number" 
                    className="w-full p-2 border rounded"
                    value={measurements.R}
                    onChange={(e) => setMeasurements({...measurements, R: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">{t.c}</label>
                  <input 
                    type="number" 
                    step="0.000000001"
                    className="w-full p-2 border rounded"
                    value={measurements.C}
                    onChange={(e) => setMeasurements({...measurements, C: e.target.value})}
                  />
                </div>
                <button 
                  onClick={handleMeasurementsSubmit}
                  disabled={loading}
                  className="w-full py-2 bg-indigo-600 text-white rounded font-medium hover:bg-indigo-700"
                >
                  {loading ? t.verifying : t.submitBtn}
                </button>
              </div>
            </div>
          </div>
        );

      case StageId.Completed:
        return (
           <div className="flex flex-col items-center justify-center h-[80vh] p-6 text-center space-y-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-800">{t.completedTitle}</h1>
            <p className="text-gray-600">
              {t.completedDesc}
            </p>
            <button 
              onClick={() => setShowResetModal(true)}
              className="text-indigo-600 font-medium hover:underline"
            >
              {t.restart}
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen pb-20 max-w-md mx-auto bg-gray-50 shadow-2xl relative">
      {/* Header */}
      <header className="bg-white border-b px-4 py-3 sticky top-0 z-40">
        <div className="flex justify-between items-center">
          <span className="font-bold text-gray-800">{t.title}</span>
          <div className="flex items-center space-x-3">
             {/* Restart Button - Only show if not in Intro or Login */}
             {stage !== StageId.Intro && stage !== StageId.Login && (
                <button
                  onClick={() => setShowResetModal(true)}
                  type="button"
                  title={t.resetTooltip}
                  className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                  </svg>
                </button>
             )}
            <button 
              onClick={() => setLang(lang === 'zh' ? 'fr' : 'zh')}
              className="px-2 py-1 bg-gray-100 rounded text-xs font-bold hover:bg-gray-200 border border-gray-300"
            >
              {lang === 'zh' ? 'FR' : '中文'}
            </button>
          </div>
        </div>
      </header>

      <StageIndicator currentStage={stage} />

      {/* Main Content */}
      <main>
        {renderContent()}
      </main>

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-bold text-gray-800 mb-2">{t.resetTitle}</h3>
            <p className="text-gray-600 mb-6">{t.resetConfirm}</p>
            <div className="flex justify-end space-x-3">
              <button 
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
              >
                {t.cancel}
              </button>
              <button 
                onClick={confirmRestart}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                {t.confirm}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Modal / Toast */}
      {feedback && (
        <div className={`fixed bottom-4 left-4 right-4 p-4 rounded-lg shadow-lg text-white transform transition-all duration-300 z-50 ${feedbackType === 'success' ? 'bg-green-600' : 'bg-red-500'}`}>
          <div className="flex justify-between items-start">
            <p className="text-sm">{feedback}</p>
            <button onClick={() => setFeedback(null)} className="ml-2 text-white opacity-75 hover:opacity-100">✕</button>
          </div>
          
          {feedbackType === 'success' && stage !== StageId.Completed && (
            <button 
              onClick={() => {
                setFeedback(null);
                setFeedbackType(null);
                // Advance Stage Logic
                if (stage === StageId.Stage1_Waveform) setStage(StageId.Stage2_Questions);
                else if (stage === StageId.Stage2_Questions) setStage(StageId.Stage3_Circuit);
                else if (stage === StageId.Stage3_Circuit) setStage(StageId.Stage4_Measurements);
              }}
              className="mt-3 w-full py-2 bg-white bg-opacity-20 rounded text-sm font-bold hover:bg-opacity-30"
            >
              {t.nextStage}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default App;