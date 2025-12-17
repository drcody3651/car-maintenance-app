import { useState, useEffect } from 'react';
import { ref, onValue, set } from 'firebase/database';
import { database } from '../firebase';

export function useFirebaseDatabase(path, initialValue) {
  const [data, setData] = useState(initialValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const dbRef = ref(database, path);

    const unsubscribe = onValue(
      dbRef,
      (snapshot) => {
        const value = snapshot.val();
        setData(value !== null ? value : initialValue);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [path]);

  const updateData = async (newData) => {
    try {
      const dbRef = ref(database, path);
      await set(dbRef, newData);
      setData(newData);
    } catch (err) {
      setError(err);
      throw err;
    }
  };

  return [data, updateData, loading, error];
}
