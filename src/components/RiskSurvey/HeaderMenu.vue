<template>
    <div class="header">
        <div class="left">
            <img src="@/assets/logos/logo.png"></img>
            <span class="title">{{ $t('app.title') }}</span>
        </div>
        <div class="right">
            <div class="menu" @click="jumpTo(1)">
                <img src="@/assets/img/系统导航.png"></img>
                <span>{{ $t('header.home') }}</span>
            </div>
            <el-divider direction="verical"></el-divider>
            <!-- 语言切换 -->
            <LangSwitch class="lang"></LangSwitch>
            <el-divider direction="vertical"></el-divider>
            <div class="user">
                <img src="@/assets/logos/logo.png"></img>
            </div>
        </div>
    </div>
</template>
<script>
import LangSwitch from "@/components/LangSwitch.vue"
export default{
    components: { LangSwitch },
    data(){
        return{
            
        }
    },
    methods:{
        jumpTo(num){
            switch(num){
                case 1:
                    this.$router.push('/');
                    break;                
            }
        }
    }
}
</script>
<style scoped>
.header{
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 68px;
    background: #1F60A7;
}
.left{
    display: flex;
    align-items: center
}
.header .left img{
    height: 32px;
    width: 32px;
    margin: 0 12px 0 18px
}
.left .title{
    white-space: nowrap;
    height: 30px;
    font-size: 22px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    color: #FFFFFF;
    line-height: 30px;
}
.header .right .user img{
    height: 32px;
    width: 32px;
    margin: auto 20px;
}
.header .right .user{
    display: flex;
    align-items: center
}
.right{
    display: flex;
    align-items: center
}
.right .menu{
    /* margin: 40px; */
    padding:20px;
    cursor: pointer;
    width: 180px;
    display: flex;
    align-items: center;
    text-align: center;
    justify-content: center
}
.right .menu:hover{
    background: #195392;
}
.right .menu span{ 
    /* 宽度随译文自适应 */
    white-space: nowrap;
    height: 25px;
    font-size: 18px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    color: #FFFFFF;
    line-height: 25px;
}
.right .menu img{
    width: 20px;
    height: 20px;
    margin-right: 10px;
}
.el-divider{
    width: 2px;
    height: 21px;
    background: rgba(255,255,255,0.1);
}
/* 语言切换按钮间距 */
.right .lang{
    margin: 0 10px;
}
</style>
