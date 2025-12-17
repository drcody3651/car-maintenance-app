import { useState } from 'react';

export default function VehicleForm({ onSubmit, onCancel, initialData }) {
  const getInitialValidityMonths = () => {
    if (initialData?.inspectionValidityMonths) {
      return initialData.inspectionValidityMonths.toString();
    }
    if (initialData?.inspectionValidityYears) {
      return (initialData.inspectionValidityYears * 12).toString();
    }
    return '24';
  };

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    licensePlate: initialData?.licensePlate || '',
    mileage: initialData?.mileage ?? '',
    lastInspectionDate: initialData?.lastInspectionDate || '',
    inspectionValidityMonths: getInitialValidityMonths(),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      mileage: parseInt(formData.mileage, 10) || 0,
      inspectionValidityMonths: parseInt(formData.inspectionValidityMonths, 10) || 24,
      id: initialData?.id || Date.now().toString(),
      createdAt: initialData?.createdAt || new Date().toISOString(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          차량명
        </label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="예: 쏘나타 DN8"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          번호판
        </label>
        <input
          type="text"
          required
          value={formData.licensePlate}
          onChange={(e) => setFormData({ ...formData, licensePlate: e.target.value })}
          placeholder="예: 12가 3456"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          현재 주행거리 (km)
        </label>
        <input
          type="number"
          required
          min="0"
          value={formData.mileage}
          onChange={(e) => setFormData({ ...formData, mileage: e.target.value })}
          placeholder="예: 50000"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          최근 자동차 검사일
        </label>
        <input
          type="date"
          value={formData.lastInspectionDate}
          onChange={(e) => setFormData({ ...formData, lastInspectionDate: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          검사 유효기간
        </label>
        <select
          value={formData.inspectionValidityMonths}
          onChange={(e) => setFormData({ ...formData, inspectionValidityMonths: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="12">1년 (신규등록 4년 미만)</option>
          <option value="24">2년 (신규등록 4년 이상)</option>
          <option value="6">6개월 (화물차 5년 이상)</option>
        </select>
      </div>
      {formData.lastInspectionDate && (
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800">
            <span className="font-medium">다음 검사 예정일: </span>
            {(() => {
              const lastDate = new Date(formData.lastInspectionDate);
              const nextDate = new Date(lastDate);
              const months = parseInt(formData.inspectionValidityMonths || '24', 10);
              nextDate.setMonth(nextDate.getMonth() + months);
              return nextDate.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
            })()}
          </p>
        </div>
      )}
      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          {initialData ? '수정' : '등록'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors font-medium"
          >
            취소
          </button>
        )}
      </div>
    </form>
  );
}
