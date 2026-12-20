// Journal tab: combines keyword search and all repository filters.
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import DreamFilters from '@/components/DreamFilters';
import DreamList from '@/components/DreamList';
import { Screen } from '@/components/Screen';
import {
  listTags,
  searchDreams,
  type DreamFilters as Filters,
} from '@/data/dream-repository';
import type { Dream, Tag } from '@/types/dream';

export default function JournalScreen() {
  const db = useSQLiteContext();
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [filters, setFilters] = useState<Filters>({});
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [nextDreams, nextTags] = await Promise.all([
        searchDreams(db, filters),
        listTags(db),
      ]);
      setDreams(nextDreams);
      setTags(nextTags);
    } catch (error) {
      console.error(error);
    }
  }, [db, filters]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <Screen>
      <View style={{ flex: 1 }}>
        <DreamFilters value={filters} tags={tags} onChange={setFilters} />
        <View style={{ flex: 1 }}>
          <DreamList
            dreams={dreams}
            refreshing={refreshing}
            onPressDream={(dream) =>
              router.push({ pathname: '/dream/[id]', params: { id: dream.id } })
            }
            onRefresh={async () => {
              setRefreshing(true);
              await load();
              setRefreshing(false);
            }}
          />
        </View>
      </View>
    </Screen>
  );
}
