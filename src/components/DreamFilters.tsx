// Search and filter controls displayed above the journal list.
import { Column, Host, Picker, TextInput, useNativeState } from '@expo/ui';
import { Platform } from 'react-native';

import type { DreamFilters as Filters } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import {
  DREAM_TYPE_LABELS,
  DREAM_TYPES,
  TONE_LABELS,
  TONES,
  type DreamType,
  type Tag,
  type Tone,
} from '@/types/dream';

type Props = {
  value: Filters;
  tags: Tag[];
  onChange: (filters: Filters) => void;
};

export default function DreamFilters({ value, tags, onChange }: Props) {
  const theme = useTheme();
  const query = useNativeState(value.query ?? '');

  return (
    <Host
      matchContents={{ vertical: true }}
      colorScheme={theme.scheme}
      style={{
        width: '100%',
        paddingHorizontal: 16,
        paddingTop: Platform.OS === 'ios' ? 36 : 16,
        paddingBottom: 16,
      }}>
      <Column spacing={8} style={{ width: '100%' }}>
        <TextInput
          value={query}
          onChangeText={(text) => onChange({ ...value, query: text })}
          placeholder="Rechercher : mot-clé, personnage, tag…"
          accessibilityLabel="Rechercher"
          autoCapitalize="none"
          style={{ width: '100%' }}
        />

        <Picker
          selectedValue={value.type ?? 'all'}
          onValueChange={(next) => onChange({
            ...value,
            type: next === 'all' ? undefined : next as DreamType,
          })}
          accessibilityLabel="Filtrer par type">
          <Picker.Item label="Tous les types" value="all" />
          {DREAM_TYPES.map((dreamType) => (
            <Picker.Item
              key={dreamType}
              label={DREAM_TYPE_LABELS[dreamType]}
              value={dreamType}
            />
          ))}
        </Picker>

        <Picker
          selectedValue={value.tone ?? 'all'}
          onValueChange={(next) => onChange({
            ...value,
            tone: next === 'all' ? undefined : next as Tone,
          })}
          accessibilityLabel="Filtrer par tonalité">
          <Picker.Item label="Toutes les tonalités" value="all" />
          {TONES.map((tone) => (
            <Picker.Item key={tone} label={TONE_LABELS[tone]} value={tone} />
          ))}
        </Picker>

        <Picker
          selectedValue={value.tagId ?? 'all'}
          onValueChange={(next) => onChange({
            ...value,
            tagId: next === 'all' ? undefined : String(next),
          })}
          accessibilityLabel="Filtrer par tag">
          <Picker.Item label="Tous les tags" value="all" />
          {tags.map((tag) => (
            <Picker.Item key={tag.id} label={`#${tag.label}`} value={tag.id} />
          ))}
        </Picker>
      </Column>
    </Host>
  );
}
