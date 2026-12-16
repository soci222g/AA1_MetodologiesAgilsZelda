import { AUDIO } from '../core/constants.js';
import { EVENTS } from '../core/events.js';

export class AudioManager extends Phaser.Scene
{
    constructor()
    {
        super({key:'AudioManager',active:true}); // runs from boot to the end, so music survives scene changes
    }

    create()
    {
        this.music = null;

        this.setListeners();
    }

    setListeners()
    {
        this.game.events.on(EVENTS.MUSIC_PLAY,this.onMusicPlay,this);
        this.game.events.on(EVENTS.MUSIC_STOP,this.onMusicStop,this);
        this.game.events.on(EVENTS.SFX_PLAY,this.onSfxPlay,this);
        this.game.events.on(EVENTS.HERO_DAMAGED,this.onHeroDamaged,this);
        this.game.events.on(EVENTS.DIALOG_OPENED,this.onDialogOpened,this);
    }

    onMusicPlay(_key)
    {
        if(this.music?.key==_key && this.music.isPlaying)
        {
            return;
        }
        this.onMusicStop();
        if(this.cache.audio.exists(_key)) // skips files not added to assets/audio yet
        {
            this.music = this.sound.add(_key,
            {
                loop:AUDIO.LOOPED_MUSIC.includes(_key),
                volume:AUDIO.MUSIC_VOLUME
            });
            this.music.play();
        }
    }

    onMusicStop()
    {
        this.music?.destroy();
        this.music = null;
    }

    onSfxPlay(_key)
    {
        if(this.cache.audio.exists(_key))
        {
            this.sound.play(_key,{volume:AUDIO.SFX_VOLUME});
        }
    }

    onHeroDamaged()
    {
        this.onSfxPlay(AUDIO.SFX.HURT);
    }

    onDialogOpened()
    {
        this.onSfxPlay(AUDIO.SFX.DIALOG);
    }
}
