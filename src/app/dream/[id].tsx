// Dynamic edit screen: loads one dream, reuses the form, and offers confirmed deletion.
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import DreamForm from '@/components/DreamForm';
import { Screen } from '@/components/Screen';
import {
  deleteDream,
  dreamToInput,
  getDream,
  updateDream,
} from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import type { Dream } from '@/types/dream';

export default function EditDreamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const theme = useTheme();
  const [dream, setDream] = useState<Dream | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    let active = true;
    getDream(db, id).then((found) => {
      if (active) setDream(found);
    }).catch((error) => console.error(error));
    return () => {
      active = false;
    };
  }, [db, id]);

  if (!dream) {
    return (
      <Screen>
        <Text style={{ color: theme.text, textAlign: 'center', marginTop: 32 }}>
          Chargement du rêve…
        </Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <DreamForm
        initialValue={dreamToInput(dream)}
        submitLabel="Modifier le rêve"
        onSubmit={async (input) => {
          await updateDream(db, dream.id, input);
          router.back();
        }}
      />
      <View style={styles.deleteArea}>
        <Pressable
          style={[
            styles.deleteButton,
            {
              backgroundColor: confirmDelete ? theme.error : theme.backgroundElement,
              borderColor: theme.error,
            },
          ]}
          onPress={async () => {
            if (!confirmDelete) {
              setConfirmDelete(true);
              return;
            }
            await deleteDream(db, dream.id);
            router.back();
          }}>
          <Text style={{ color: confirmDelete ? '#ffffff' : theme.error, textAlign: 'center' }}>
            {confirmDelete ? 'Confirmer la suppression définitive' : 'Supprimer le rêve'}
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  deleteArea: { paddingHorizontal: 16, paddingBottom: 16 },
  deleteButton: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
  },
});
