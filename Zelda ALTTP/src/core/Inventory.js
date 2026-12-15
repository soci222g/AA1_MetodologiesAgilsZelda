import { INVENTORY } from './constants.js';
import { EVENTS } from './events.js';

export class Inventory
{
    constructor(_scene)
    {
        this.scene = _scene;
    }

    getAmount(_item)
    {
        return Number(localStorage.getItem(_item.KEY) ?? _item.START);
    }

    setAmount(_item,_value)
    {
        const amount = Math.min(Math.max(_value,0),_item.MAX);
        localStorage.setItem(_item.KEY,amount);
        this.scene.game.events.emit(EVENTS[_item.EVENT],amount);
    }

    addItem(_item,_value=1)
    {
        this.setAmount(_item,this.getAmount(_item)+_value);
    }

    spendItem(_item,_value=1)
    {
        if(this.getAmount(_item)<_value)
        {
            return false;
        }
        this.setAmount(_item,this.getAmount(_item)-_value);
        return true;
    }

    resetItems()
    {
        Object.values(INVENTORY).forEach(function(item)
        {
            this.setAmount(item,item.START);
        },this);
    }
}
