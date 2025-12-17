import { MAX_VEHICLES } from '../data/maintenanceTypes';

export default function VehicleList({ vehicles, onSelect, onAdd, onEdit, onDelete, selectedId }) {
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold text-gray-800">내 차량 ({vehicles.length}/{MAX_VEHICLES})</h2>
        {vehicles.length < MAX_VEHICLES && (
          <button
            onClick={onAdd}
            className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-blue-700 transition-colors"
          >
            + 차량 추가
          </button>
        )}
      </div>

      {vehicles.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p>등록된 차량이 없습니다.</p>
          <p className="text-sm mt-1">차량을 추가해주세요.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {vehicles.map((vehicle) => (
            <div
              key={vehicle.id}
              onClick={() => onSelect(vehicle.id)}
              className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                selectedId === vehicle.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-800">{vehicle.name}</h3>
                  <p className="text-sm text-gray-600">{vehicle.licensePlate}</p>
                  <p className="text-sm text-gray-500">{vehicle.mileage.toLocaleString()} km</p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); onEdit(vehicle); }}
                    className="text-gray-500 hover:text-blue-600 p-1"
                    title="수정"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(vehicle.id); }}
                    className="text-gray-500 hover:text-red-600 p-1"
                    title="삭제"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
