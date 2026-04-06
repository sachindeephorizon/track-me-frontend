import { View, Text, StyleSheet } from 'react-native';

interface RowProps {
  label: string;
  value: string;
  valueColor?: string;
}

export default function Row({ label, value, valueColor }: RowProps) {
  return (
    <View style={s.row}>
      <Text style={s.label}>{label}</Text>
      <Text style={[s.value, valueColor ? { color: valueColor } : undefined]}>
        {value}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  label: { fontSize: 12, color: '#94A3B8', fontWeight: '500' },
  value: { fontSize: 12, fontWeight: '700', color: '#F1F5F9' },
});
