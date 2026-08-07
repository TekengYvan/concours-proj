import React from 'react';
import { MOCK_HISTORY } from '../data/mockData';

export const AnalyticsView: React.FC = () => {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
      <div>
        <h1 className="text-3xl font-extrabold text-[#181c1e] mb-1">
          Analytics & Historique d'Oral
        </h1>
        <p className="text-sm text-[#43474e]">
          Suivez la progression de vos compétences orales (clarté, pertinence du fond, posture physique).
        </p>
      </div>

      {/* Competencies Progress Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-[#e0e3e5] shadow-xs">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-[#002045]">Clarté de la voix</h3>
            <span className="text-xl font-bold text-[#38A169]">88%</span>
          </div>
          <div className="w-full bg-[#e5e9eb] h-2 rounded-full overflow-hidden mb-3">
            <div className="bg-[#38A169] h-full w-[88%] rounded-full"></div>
          </div>
          <p className="text-xs text-[#43474e]">
            Excellente articulation. Veillez à bien temporiser les silences.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-[#e0e3e5] shadow-xs">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-[#002045]">Pertinence du contenu</h3>
            <span className="text-xl font-bold text-[#2B6CB0]">82%</span>
          </div>
          <div className="w-full bg-[#e5e9eb] h-2 rounded-full overflow-hidden mb-3">
            <div className="bg-[#2B6CB0] h-full w-[82%] rounded-full"></div>
          </div>
          <p className="text-xs text-[#43474e]">
            Bonne maîtrise du vocabulaire administratif et juridique.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-[#e0e3e5] shadow-xs">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-[#002045]">Posture & Regard</h3>
            <span className="text-xl font-bold text-[#DD6B20]">78%</span>
          </div>
          <div className="w-full bg-[#e5e9eb] h-2 rounded-full overflow-hidden mb-3">
            <div className="bg-[#DD6B20] h-full w-[78%] rounded-full"></div>
          </div>
          <p className="text-xs text-[#43474e]">
            Pensez à fixer davantage l'objectif de la caméra sans bouger la tête.
          </p>
        </div>
      </div>

      {/* Detailed History Log Table */}
      <div className="bg-white rounded-xl p-6 border border-[#e0e3e5] shadow-xs">
        <h2 className="text-lg font-bold text-[#002045] mb-6 flex items-center gap-2">
          <span className="material-symbols-outlined">analytics</span>
          Journal complet des évaluations d'oral
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#e0e3e5] text-[#43474e] uppercase font-semibold">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Concours</th>
                <th className="py-3 px-4">Durée</th>
                <th className="py-3 px-4">Clarté</th>
                <th className="py-3 px-4">Pertinence</th>
                <th className="py-3 px-4">Posture</th>
                <th className="py-3 px-4">Score Global</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f4f6]">
              {MOCK_HISTORY.map((item) => (
                <tr key={item.id} className="hover:bg-[#f7fafc]">
                  <td className="py-3.5 px-4 font-semibold text-[#181c1e]">{item.date}</td>
                  <td className="py-3.5 px-4 text-[#002045] font-bold">{item.concourse}</td>
                  <td className="py-3.5 px-4 text-[#43474e]">{item.duration}</td>
                  <td className="py-3.5 px-4 text-[#38A169] font-semibold">{item.clarity}%</td>
                  <td className="py-3.5 px-4 text-[#2B6CB0] font-semibold">{item.relevance}%</td>
                  <td className="py-3.5 px-4 text-[#DD6B20] font-semibold">{item.posture}%</td>
                  <td className="py-3.5 px-4 font-bold text-sm text-[#002045]">
                    {item.score}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
