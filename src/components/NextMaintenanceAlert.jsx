import { MAINTENANCE_TYPES } from '../data/maintenanceTypes';

export default function NextMaintenanceAlert({ vehicle, maintenanceRecords }) {
  const calculateInspectionAlert = () => {
    if (!vehicle.lastInspectionDate) {
      return {
        type: '자동차 검사',
        status: 'warning',
        message: '검사 기록 없음',
        priority: 3,
      };
    }

    const today = new Date();
    const lastInspection = new Date(vehicle.lastInspectionDate);
    const validityMonths = vehicle.inspectionValidityMonths || (vehicle.inspectionValidityYears ? vehicle.inspectionValidityYears * 12 : 24);
    const nextInspection = new Date(lastInspection);
    nextInspection.setMonth(nextInspection.getMonth() + validityMonths);

    const daysRemaining = Math.ceil((nextInspection - today) / (1000 * 60 * 60 * 24));

    if (daysRemaining <= 0) {
      return {
        type: '자동차 검사',
        status: 'overdue',
        message: `${Math.abs(daysRemaining)}일 초과`,
        priority: 0,
      };
    } else if (daysRemaining <= 30) {
      return {
        type: '자동차 검사',
        status: 'overdue',
        message: `${daysRemaining}일 남음 (${nextInspection.toLocaleDateString('ko-KR')})`,
        priority: 0,
      };
    } else if (daysRemaining <= 90) {
      return {
        type: '자동차 검사',
        status: 'soon',
        message: `${daysRemaining}일 남음 (${nextInspection.toLocaleDateString('ko-KR')})`,
        priority: 2,
      };
    } else {
      return {
        type: '자동차 검사',
        status: 'ok',
        message: `${nextInspection.toLocaleDateString('ko-KR')} 까지`,
        priority: 5,
      };
    }
  };

  const calculateNextMaintenance = () => {
    const alerts = [];
    const today = new Date();

    // 자동차 검사 알림 추가
    alerts.push(calculateInspectionAlert());

    MAINTENANCE_TYPES.forEach((type) => {
      if (!type.intervalKm && !type.intervalMonths) return;

      const lastRecord = maintenanceRecords
        .filter((r) => {
          if (Array.isArray(r.types)) return r.types.includes(type.id);
          return r.type === type.id;
        })
        .sort((a, b) => new Date(b.date) - new Date(a.date))[0];

      if (!lastRecord) {
        alerts.push({
          type: type.name,
          status: 'warning',
          message: '정비 기록 없음',
          priority: 3,
        });
        return;
      }

      const lastDate = new Date(lastRecord.date);
      const monthsSince = (today - lastDate) / (1000 * 60 * 60 * 24 * 30);
      const kmSince = vehicle.mileage - lastRecord.mileage;

      const kmRemaining = type.intervalKm ? type.intervalKm - kmSince : null;
      const monthsRemaining = type.intervalMonths ? type.intervalMonths - monthsSince : null;

      let status = 'ok';
      let message = '';
      let priority = 0;

      if ((kmRemaining !== null && kmRemaining <= 0) || (monthsRemaining !== null && monthsRemaining <= 0)) {
        status = 'overdue';
        priority = 1;
        if (kmRemaining !== null && kmRemaining <= 0) {
          message = `${Math.abs(Math.round(kmRemaining)).toLocaleString()}km 초과`;
        } else {
          message = `${Math.abs(Math.round(monthsRemaining))}개월 초과`;
        }
      } else if ((kmRemaining !== null && kmRemaining <= 2000) || (monthsRemaining !== null && monthsRemaining <= 1)) {
        status = 'soon';
        priority = 2;
        if (kmRemaining !== null && kmRemaining <= 2000) {
          message = `${Math.round(kmRemaining).toLocaleString()}km 남음`;
        } else {
          message = `약 ${Math.round(monthsRemaining)}개월 남음`;
        }
      } else {
        status = 'ok';
        priority = 4;
        if (kmRemaining !== null) {
          message = `${Math.round(kmRemaining).toLocaleString()}km 남음`;
        } else if (monthsRemaining !== null) {
          message = `약 ${Math.round(monthsRemaining)}개월 남음`;
        }
      }

      alerts.push({ type: type.name, status, message, priority });
    });

    return alerts.sort((a, b) => a.priority - b.priority);
  };

  const alerts = calculateNextMaintenance();

  const getStatusStyle = (status) => {
    switch (status) {
      case 'overdue':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'soon':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'warning':
        return 'bg-gray-100 text-gray-600 border-gray-200';
      default:
        return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  const getStatusLabel = (status, type) => {
    const isInspection = type === '자동차 검사';
    switch (status) {
      case 'overdue':
        return isInspection ? '⚠️ 검사 필요' : '⚠️ 교체 필요';
      case 'soon':
        return isInspection ? '🔔 검사 예정' : '🔔 곧 교체';
      case 'warning':
        return '❓ 확인 필요';
      default:
        return '✅ 양호';
    }
  };

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold text-gray-800">정비 예정</h2>
      <div className="grid gap-2">
        {alerts.map((alert, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-lg border ${getStatusStyle(alert.status)}`}
          >
            <div className="flex justify-between items-center">
              <div>
                <span className="font-medium">{alert.type}</span>
                <span className="ml-2 text-sm">{getStatusLabel(alert.status, alert.type)}</span>
              </div>
              <span className="text-sm">{alert.message}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
