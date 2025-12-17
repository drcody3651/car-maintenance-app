import { useState } from 'react';
import { MAINTENANCE_TYPES } from '../data/maintenanceTypes';

export default function MaintenanceHistory({ records, onAdd, onEdit, onDelete }) {
  const [selectedImage, setSelectedImage] = useState(null);

  const getTypeName = (typeId) => {
    return MAINTENANCE_TYPES.find((t) => t.id === typeId)?.name || typeId;
  };

  const getTypeNames = (record) => {
    if (Array.isArray(record.types)) {
      return record.types.map(getTypeName);
    }
    if (record.type) {
      return [getTypeName(record.type)];
    }
    return [];
  };

  const sortedRecords = [...records].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold text-gray-800">정비 이력</h2>
        <button
          onClick={onAdd}
          className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-green-700 transition-colors"
        >
          + 정비 기록
        </button>
      </div>

      {sortedRecords.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p>정비 이력이 없습니다.</p>
          <p className="text-sm mt-1">정비 기록을 추가해주세요.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sortedRecords.map((record) => (
            <div key={record.id} className="p-3 bg-white rounded-lg border border-gray-200">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-1 mb-1">
                    {getTypeNames(record).map((name, idx) => (
                      <span key={idx} className="inline-block px-2 py-0.5 bg-blue-100 text-blue-800 text-sm rounded">
                        {name}
                      </span>
                    ))}
                    <span className="text-sm text-gray-500 ml-1">{record.date}</span>
                  </div>
                  <div className="mt-1 text-sm text-gray-600">
                    <span>{record.mileage.toLocaleString()} km</span>
                    {record.cost > 0 && (
                      <span className="ml-3 text-green-700 font-medium">
                        {record.cost.toLocaleString()}원
                      </span>
                    )}
                  </div>
                  {record.shop && (
                    <p className="text-sm text-gray-500 mt-1">📍 {record.shop}</p>
                  )}
                  {record.memo && (
                    <p className="text-sm text-gray-500 mt-1">💬 {record.memo}</p>
                  )}

                  {/* 이미지 미리보기 */}
                  {record.images && record.images.length > 0 && (
                    <div className="mt-2">
                      <div className="flex gap-2 flex-wrap">
                        {record.images.map((img, imgIdx) => (
                          <button
                            key={imgIdx}
                            onClick={() => setSelectedImage(img.url)}
                            className="relative group"
                          >
                            <img
                              src={img.url}
                              alt={`정비 이미지 ${imgIdx + 1}`}
                              className="w-16 h-16 object-cover rounded-lg border border-gray-200 hover:border-blue-500 transition-colors"
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 rounded-lg transition-all flex items-center justify-center">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path d="M5 8a1 1 0 011-1h1V6a1 1 0 012 0v1h1a1 1 0 110 2H9v1a1 1 0 11-2 0V9H6a1 1 0 01-1-1z" />
                                <path fillRule="evenodd" d="M2 6a2 2 0 012-2h12a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zm2 0h12v8H4V6z" clipRule="evenodd" />
                              </svg>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => onEdit(record)}
                    className="text-gray-500 hover:text-blue-600 p-1"
                    title="수정"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => onDelete(record.id)}
                    className="text-gray-500 hover:text-red-600 p-1"
                    title="삭제"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 이미지 확대 모달 */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-full max-h-full">
            <img
              src={selectedImage}
              alt="확대된 이미지"
              className="max-w-full max-h-[90vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-2 right-2 w-8 h-8 bg-black bg-opacity-50 text-white rounded-full flex items-center justify-center hover:bg-opacity-75 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
