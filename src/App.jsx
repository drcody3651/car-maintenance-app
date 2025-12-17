import { useState } from 'react';
import { useFirebaseDatabase } from './hooks/useFirebaseDatabase';
import VehicleList from './components/VehicleList';
import VehicleForm from './components/VehicleForm';
import MaintenanceHistory from './components/MaintenanceHistory';
import MaintenanceForm from './components/MaintenanceForm';
import NextMaintenanceAlert from './components/NextMaintenanceAlert';
import Modal from './components/Modal';

function App() {
  const [vehicles, setVehicles, vehiclesLoading] = useFirebaseDatabase('vehicles', []);
  const [maintenanceRecords, setMaintenanceRecords, recordsLoading] = useFirebaseDatabase('maintenanceRecords', []);
  const [selectedVehicleId, setSelectedVehicleId] = useState(null);
  const [activeTab, setActiveTab] = useState('status');

  const loading = vehiclesLoading || recordsLoading;

  const [vehicleModal, setVehicleModal] = useState({ open: false, data: null });
  const [maintenanceModal, setMaintenanceModal] = useState({ open: false, data: null });

  const vehicleList = Array.isArray(vehicles) ? vehicles : [];
  const recordList = Array.isArray(maintenanceRecords) ? maintenanceRecords : [];

  const selectedVehicle = vehicleList.find((v) => v.id === selectedVehicleId);
  const vehicleRecords = recordList.filter((r) => r.vehicleId === selectedVehicleId);

  const handleAddVehicle = (vehicle) => {
    setVehicles([...vehicleList, vehicle]);
    setVehicleModal({ open: false, data: null });
    setSelectedVehicleId(vehicle.id);
  };

  const handleEditVehicle = (vehicle) => {
    setVehicles(vehicleList.map((v) => (v.id === vehicle.id ? vehicle : v)));
    setVehicleModal({ open: false, data: null });
  };

  const handleDeleteVehicle = (id) => {
    if (window.confirm('이 차량을 삭제하시겠습니까? 정비 이력도 함께 삭제됩니다.')) {
      setVehicles(vehicleList.filter((v) => v.id !== id));
      setMaintenanceRecords(recordList.filter((r) => r.vehicleId !== id));
      if (selectedVehicleId === id) {
        setSelectedVehicleId(null);
      }
    }
  };

  const handleAddMaintenance = (record) => {
    setMaintenanceRecords([...recordList, record]);
    setMaintenanceModal({ open: false, data: null });
    if (record.mileage > selectedVehicle.mileage) {
      setVehicles(vehicleList.map((v) =>
        v.id === selectedVehicleId ? { ...v, mileage: record.mileage } : v
      ));
    }
  };

  const handleEditMaintenance = (record) => {
    setMaintenanceRecords(recordList.map((r) => (r.id === record.id ? record : r)));
    setMaintenanceModal({ open: false, data: null });
  };

  const handleDeleteMaintenance = (id) => {
    if (window.confirm('이 정비 기록을 삭제하시겠습니까?')) {
      setMaintenanceRecords(recordList.filter((r) => r.id !== id));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">데이터 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-blue-600 text-white py-4 px-4 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-xl font-bold">차량 정비 관리</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4">
        <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
          <VehicleList
            vehicles={vehicleList}
            selectedId={selectedVehicleId}
            onSelect={setSelectedVehicleId}
            onAdd={() => setVehicleModal({ open: true, data: null })}
            onEdit={(vehicle) => setVehicleModal({ open: true, data: vehicle })}
            onDelete={handleDeleteVehicle}
          />
        </div>

        {selectedVehicle && (
          <>
            <div className="flex bg-white rounded-xl shadow-sm mb-4 overflow-hidden">
              <button
                onClick={() => setActiveTab('status')}
                className={"flex-1 py-3 px-4 text-center font-medium transition-colors " + (activeTab === 'status' ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-50")}
              >
                정비 예정
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={"flex-1 py-3 px-4 text-center font-medium transition-colors " + (activeTab === 'history' ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-50")}
              >
                정비 이력
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-4">
              {activeTab === 'status' && (
                <NextMaintenanceAlert
                  vehicle={selectedVehicle}
                  maintenanceRecords={vehicleRecords}
                />
              )}
              {activeTab === 'history' && (
                <MaintenanceHistory
                  records={vehicleRecords}
                  onAdd={() => setMaintenanceModal({ open: true, data: null })}
                  onEdit={(record) => setMaintenanceModal({ open: true, data: record })}
                  onDelete={handleDeleteMaintenance}
                />
              )}
            </div>
          </>
        )}

        {!selectedVehicle && vehicleList.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center text-gray-500">
            <p>차량을 선택하여 정비 정보를 확인하세요.</p>
          </div>
        )}
      </main>

      <Modal
        isOpen={vehicleModal.open}
        onClose={() => setVehicleModal({ open: false, data: null })}
        title={vehicleModal.data ? '차량 수정' : '차량 등록'}
      >
        <VehicleForm
          initialData={vehicleModal.data}
          onSubmit={vehicleModal.data ? handleEditVehicle : handleAddVehicle}
          onCancel={() => setVehicleModal({ open: false, data: null })}
        />
      </Modal>

      <Modal
        isOpen={maintenanceModal.open}
        onClose={() => setMaintenanceModal({ open: false, data: null })}
        title={maintenanceModal.data ? '정비 기록 수정' : '정비 기록 추가'}
      >
        <MaintenanceForm
          vehicleId={selectedVehicleId}
          vehicleMileage={selectedVehicle?.mileage}
          initialData={maintenanceModal.data}
          onSubmit={maintenanceModal.data ? handleEditMaintenance : handleAddMaintenance}
          onCancel={() => setMaintenanceModal({ open: false, data: null })}
        />
      </Modal>
    </div>
  );
}

export default App;
