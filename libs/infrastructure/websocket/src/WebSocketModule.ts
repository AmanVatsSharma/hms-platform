import { Module } from '@nestjs/common';
import { OnModuleInit } from '@nestjs/common';

// Minimal WebSocket module stub — full implementation requires
// @nestjs/websockets and socket.io to be installed.
export class WebSocketGatewayImpl implements OnModuleInit {
  onModuleInit() {
    // Gateway lifecycle hook
  }
}

@Module({
  providers: [WebSocketGatewayImpl],
  exports: [WebSocketGatewayImpl],
})
export class WebSocketModule {}
