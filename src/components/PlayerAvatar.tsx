import { Crown, Droplet, FlaskConical, Moon, Sparkles, Waves } from 'lucide-react';
import { PLAYER_AVATARS } from '../data/customization';
import type { AvatarId } from '../types/game';

interface PlayerAvatarProps {
  avatarId: AvatarId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function PlayerAvatar({ avatarId, size = 'md', className = '' }: PlayerAvatarProps) {
  const avatar = PLAYER_AVATARS.find((a) => a.id === avatarId) || PLAYER_AVATARS[0];

  const sizeMap = {
    sm: 'w-9 h-9 rounded-xl',
    md: 'w-11 h-11 rounded-2xl',
    lg: 'w-16 h-16 rounded-2xl',
    xl: 'w-20 h-20 rounded-3xl',
  };

  const iconSizeMap = {
    sm: 18,
    md: 22,
    lg: 30,
    xl: 38,
  };

  const iconSize = iconSizeMap[size];

  const renderIcon = () => {
    switch (avatarId) {
      case 'crescent':
        return <Moon size={iconSize} className="text-white drop-shadow" />;
      case 'prism':
        return <Sparkles size={iconSize} className="text-white drop-shadow" />;
      case 'crown':
        return <Crown size={iconSize} className="text-amber-100 drop-shadow" />;
      case 'wave':
        return <Waves size={iconSize} className="text-cyan-100 drop-shadow" />;
      case 'flask':
        return <FlaskConical size={iconSize} className="text-violet-100 drop-shadow" />;
      case 'drop':
      default:
        return <Droplet size={iconSize} className="text-white drop-shadow fill-white/25" />;
    }
  };

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 border border-white/25 shadow-lg overflow-hidden ${sizeMap[size]} ${className}`}
      style={{
        background: `linear-gradient(135deg, ${avatar.bgFrom}, ${avatar.bgTo})`,
      }}
      aria-label={avatar.name}
    >
      <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-white/25 pointer-events-none" />
      <div className="relative z-10">{renderIcon()}</div>
    </div>
  );
}
