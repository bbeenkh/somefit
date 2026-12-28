import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { ChatModule } from './features/chat/chat.module';

/**
 * # AppModule
 * ---
 * - 간단설명: 애플리케이션 루트 모듈
 * ---
 */
@Module({
  imports: [ChatModule],
  controllers: [AppController],
})
export class AppModule {}
