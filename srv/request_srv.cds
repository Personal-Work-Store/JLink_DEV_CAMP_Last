// db 폴더에 생성된 cds 파일을 참조
using demo.request from '../db/request';

// 서비스 이름을 선언
service RequestService {

    // 엔티티 이름을 선언하고 어떤 구조로 이루어지는지 정의
    entity Request       as projection on request.Request;

    entity Request_State as projection on request.Request_State;
}
