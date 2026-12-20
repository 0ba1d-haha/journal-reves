// Statistics tab: summarizes dream types, tones, tags and lucid-dream history.
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/Screen';
import {
  getDreamStatistics,
  type DreamStatistics,
} from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import {
  DREAM_TYPE_LABELS,
  TONE_LABELS,
  type DreamType,
  type Tone,
} from '@/types/dream';

const ACCENT = '#7868D8';

function monthLabel(value: string): string {
  const [year, month] = value.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  });
}

export default function StatisticsScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [statistics, setStatistics] = useState<DreamStatistics | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setStatistics(await getDreamStatistics(db));
      setError(null);
    } catch (caught) {
      console.error(caught);
      setError('Impossible de charger les statistiques.');
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const cardStyle = [styles.card, { backgroundColor: theme.backgroundElement }];
  const titleStyle = [styles.sectionTitle, { color: theme.text }];

  if (error) {
    return (
      <Screen>
        <Text style={[styles.message, { color: theme.error }]}>{error}</Text>
      </Screen>
    );
  }

  if (!statistics) {
    return (
      <Screen>
        <Text style={[styles.message, { color: theme.textSecondary }]}>Chargement des statistiques…</Text>
      </Screen>
    );
  }

  if (statistics.totalDreams === 0) {
    return (
      <Screen>
        <Text style={[styles.message, { color: theme.textSecondary }]}>
          Ajoute des rêves pour découvrir tes statistiques.
        </Text>
      </Screen>
    );
  }

  const maxTypeCount = Math.max(...statistics.byType.map((item) => item.count), 1);
  const maxToneCount = Math.max(...statistics.byTone.map((item) => item.count), 1);
  const maxMonthlyCount = Math.max(...statistics.byMonth.map((item) => item.total), 1);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.heading, { color: theme.text }]}>Tes rêves en chiffres</Text>
        <View style={[styles.totalCard, { backgroundColor: theme.backgroundElement }]}>
          <Text style={[styles.total, { color: ACCENT }]}>{statistics.totalDreams}</Text>
          <Text style={{ color: theme.textSecondary }}>rêves enregistrés</Text>
        </View>

        <View style={cardStyle}>
          <Text style={titleStyle}>Répartition par type</Text>
          {statistics.byType.map((item) => (
            <DistributionRow
              key={item.value}
              label={DREAM_TYPE_LABELS[item.value as DreamType]}
              count={item.count}
              max={maxTypeCount}
              textColor={theme.text}
              secondaryColor={theme.textSecondary}
            />
          ))}
        </View>

        <View style={cardStyle}>
          <Text style={titleStyle}>Répartition par tonalité</Text>
          {statistics.byTone.map((item) => (
            <DistributionRow
              key={item.value}
              label={TONE_LABELS[item.value as Tone]}
              count={item.count}
              max={maxToneCount}
              textColor={theme.text}
              secondaryColor={theme.textSecondary}
            />
          ))}
        </View>

        <View style={cardStyle}>
          <Text style={titleStyle}>Tags les plus fréquents</Text>
          {statistics.topTags.length ? statistics.topTags.map((tag) => (
            <DistributionRow
              key={tag.label}
              label={`#${tag.label}`}
              count={tag.count}
              max={statistics.topTags[0].count}
              textColor={theme.text}
              secondaryColor={theme.textSecondary}
            />
          )) : (
            <Text style={{ color: theme.textSecondary }}>Aucun tag enregistré.</Text>
          )}
        </View>

        <View style={cardStyle}>
          <Text style={titleStyle}>Rêves lucides dans le temps</Text>
          {statistics.byMonth.map((item) => (
            <View key={item.month} style={styles.monthRow}>
              <Text style={[styles.monthLabel, { color: theme.text }]}>
                {monthLabel(item.month)}
              </Text>
              <View style={styles.monthBars}>
                <DistributionRow
                  label="Tous"
                  count={item.total}
                  max={maxMonthlyCount}
                  textColor={theme.text}
                  secondaryColor={theme.textSecondary}
                  color={theme.backgroundSelected}
                />
                <DistributionRow
                  label="Lucides"
                  count={item.lucid}
                  max={maxMonthlyCount}
                  textColor={theme.text}
                  secondaryColor={theme.textSecondary}
                  color={ACCENT}
                />
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

type DistributionRowProps = {
  label: string;
  count: number;
  max: number;
  textColor: string;
  secondaryColor: string;
  color?: string;
};

function DistributionRow({
  label,
  count,
  max,
  textColor,
  secondaryColor,
  color = ACCENT,
}: DistributionRowProps) {
  return (
    <View style={styles.distributionRow}>
      <View style={styles.rowLabels}>
        <Text style={[styles.rowLabel, { color: textColor }]}>{label}</Text>
        <Text style={[styles.count, { color: secondaryColor }]}>{count}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: `${color}30` }]}>
        <View style={[styles.bar, { width: `${(count / max) * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  heading: { fontSize: 24, fontWeight: '700' },
  totalCard: { alignItems: 'center', borderRadius: 16, padding: 20 },
  total: { fontSize: 36, fontWeight: '700' },
  card: { borderRadius: 16, padding: 16, gap: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '600', marginBottom: 2 },
  distributionRow: { gap: 5 },
  rowLabels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { fontSize: 14 },
  count: { fontSize: 13, fontVariant: ['tabular-nums'] },
  track: { height: 8, borderRadius: 8, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 8 },
  monthRow: { gap: 8 },
  monthLabel: { fontSize: 14, fontWeight: '500', textTransform: 'capitalize' },
  monthBars: { gap: 8, paddingLeft: 8 },
  message: { margin: 24, textAlign: 'center', fontSize: 16 },
});
