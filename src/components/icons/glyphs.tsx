import type { ReactNode } from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

export interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
  testID?: string;
}

interface GlyphProps extends IconProps {
  children: ReactNode;
}

/** Shared 24×24 frame: one stroke style for every glyph in the set. */
export function IconFrame({
  size = 24,
  color = '#241A2E',
  strokeWidth = 1.8,
  testID,
  children,
}: GlyphProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" testID={testID}>
      <G stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </G>
    </Svg>
  );
}

export function DropletIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Path d="M12 3.5c3.2 4.3 5.6 7.4 5.6 10.4a5.6 5.6 0 0 1-11.2 0C6.4 10.9 8.8 7.8 12 3.5Z" />
      <Path d="M9.5 14.5a2.6 2.6 0 0 0 2 2.6" />
    </IconFrame>
  );
}

export function LotionIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Rect x={8.2} y={7.5} width={7.6} height={13} rx={2} />
      <Path d="M10 4h4v3.5h-4z" />
      <Path d="M10.5 12.5h3" />
      <Path d="M10.5 16h3" />
    </IconFrame>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Circle cx={12} cy={12} r={3.6} />
      <Path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19" />
    </IconFrame>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Path d="M20 13.2A8.2 8.2 0 1 1 10.8 4 6.6 6.6 0 0 0 20 13.2Z" />
    </IconFrame>
  );
}

export function SparklesIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z" />
      <Path d="M19 14l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z" />
    </IconFrame>
  );
}

export function LeafIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Path d="M5.5 18.5C5.5 9.5 11 5 20 5c0 9.5-4.5 14.5-13.5 14" />
      <Path d="M5.5 18.5c3.5-5.5 7.5-9 11.5-10.5" />
    </IconFrame>
  );
}

export function FlowerIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Circle cx={12} cy={12} r={2.6} />
      <Path d="M12 3.5c1.6 2.3 1.6 4.3 0 6.5-1.6-2.2-1.6-4.2 0-6.5Z" />
      <Path d="M20.5 12c-2.3 1.6-4.3 1.6-6.5 0 2.2-1.6 4.2-1.6 6.5 0Z" />
      <Path d="M12 20.5c-1.6-2.3-1.6-4.3 0-6.5 1.6 2.2 1.6 4.2 0 6.5Z" />
      <Path d="M3.5 12c2.3-1.6 4.3-1.6 6.5 0-2.2 1.6-4.2 1.6-6.5 0Z" />
    </IconFrame>
  );
}

export function ScissorsIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Circle cx={6.5} cy={6.5} r={2.5} />
      <Circle cx={6.5} cy={17.5} r={2.5} />
      <Path d="M8.6 8.2 20 19M8.6 15.8 20 5" />
    </IconFrame>
  );
}

export function DumbbellIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Path d="M7 7v10M4.5 9.5v5M17 7v10M19.5 9.5v5M7 12h10" />
    </IconFrame>
  );
}

export function HeartIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Path d="M12 20s-7.2-4.6-9.3-9.4C1.4 7.6 4 5 7 5c2 0 3.7 1.1 5 2.8C13.3 6.1 15 5 17 5c3 0 5.6 2.6 4.3 5.6C19.2 15.4 12 20 12 20Z" />
    </IconFrame>
  );
}

export function CoffeeIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Path d="M4 9h13v6.5a4.5 4.5 0 0 1-4.5 4.5h-4A4.5 4.5 0 0 1 4 15.5V9Z" />
      <Path d="M17 10h1.8a2.3 2.3 0 0 1 0 4.6H17" />
      <Path d="M8 6.3c0-1 .8-1 .8-2M12 6.3c0-1 .8-1 .8-2" />
    </IconFrame>
  );
}

export function BookIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v17.5H7.5A2.5 2.5 0 0 0 5 22V4.5Z" />
      <Path d="M5 19.5A2.5 2.5 0 0 1 7.5 17H19" />
    </IconFrame>
  );
}

export function WavesIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Path d="M3 9.5c2.2-2.2 4.4-2.2 6.6 0s4.4 2.2 6.6 0 4.4-2.2 4.8 0" />
      <Path d="M3 14.5c2.2-2.2 4.4-2.2 6.6 0s4.4 2.2 6.6 0 4.4-2.2 4.8 0" />
    </IconFrame>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <IconFrame {...props} strokeWidth={props.strokeWidth ?? 2.2}>
      <Path d="M20 6.5 9.5 17 4 11.5" />
    </IconFrame>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <IconFrame {...props} strokeWidth={props.strokeWidth ?? 2}>
      <Path d="M12 5v14M5 12h14" />
    </IconFrame>
  );
}

export function BellIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Path d="M18 9.5a6 6 0 1 0-12 0c0 5.5-2 6.5-2 6.5h16s-2-1-2-6.5" />
      <Path d="M10.3 20a1.9 1.9 0 0 0 3.4 0" />
    </IconFrame>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Rect x={3.5} y={5.5} width={17} height={16} rx={2.5} />
      <Path d="M8 3v4M16 3v4M3.5 10h17" />
    </IconFrame>
  );
}

export function CheckSquareIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Rect x={4} y={4} width={16} height={16} rx={3.5} />
      <Path d="M9 12.2l2.2 2.2L15.5 9.8" />
    </IconFrame>
  );
}

export function PackageIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Path d="M12 3 4.5 7.2v9.6L12 21l7.5-4.2V7.2L12 3Z" />
      <Path d="M4.5 7.2 12 11.4l7.5-4.2M12 11.4V21" />
    </IconFrame>
  );
}

export function ChartIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Path d="M4.5 20h15" />
      <Path d="M7.5 16v-5M12.5 16V6M17.5 16v-8.5" />
    </IconFrame>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Circle cx={12} cy={8} r={3.6} />
      <Path d="M5.5 20a6.8 6.8 0 0 1 13 0" />
    </IconFrame>
  );
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <IconFrame {...props} strokeWidth={props.strokeWidth ?? 2.2}>
      <Path d="M14.5 6 9 12l5.5 6" />
    </IconFrame>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <IconFrame {...props} strokeWidth={props.strokeWidth ?? 2.2}>
      <Path d="M9.5 6 15 12l-5.5 6" />
    </IconFrame>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <IconFrame {...props} strokeWidth={props.strokeWidth ?? 2}>
      <Path d="M15 5l-7 7 7 7" />
    </IconFrame>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Path d="M4 20l1-4L15.5 5.5a2.1 2.1 0 0 1 3 3L8 19l-4 1Z" />
    </IconFrame>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <IconFrame {...props} strokeWidth={props.strokeWidth ?? 2.2}>
      <Path d="M6 9.5l6 6 6-6" />
    </IconFrame>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <IconFrame {...props} strokeWidth={props.strokeWidth ?? 2.2}>
      <Path d="M6 6l12 12M18 6L6 18" />
    </IconFrame>
  );
}

export function FlameIcon(props: IconProps) {
  return (
    <IconFrame {...props}>
      <Path d="M12 3.5c.8 3.2 3.2 5 3.2 8.2a4.9 4.9 0 0 1-9.8 0c0-1.6.6-2.6 1.5-3.8.3 1.1 1 1.9 2 2.3-.2-2.4.2-5.3 3.1-6.7Z" />
    </IconFrame>
  );
}
