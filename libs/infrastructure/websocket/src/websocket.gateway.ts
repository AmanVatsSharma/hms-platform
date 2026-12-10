/**
 * WebSocket gateway for real-time HMS updates.
 */

import { Module } from '@nestjs/common';
import { WsEvent, WsRoom } from './websocket.events.js';

@Module({
  providers: [],
  exports: [],
})
export class WebsocketModule {
  // Gateway will be implemented with @nestjs/websockets + @nestjs/platform-socket.io
}

export { WsEvent, WsRoom };
