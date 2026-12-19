import numpy as np
from learning import World, Policy, motor_groups, motor_activity, evaluate

def test_rewards_and_end():
 w=World(1,limit=1);w.position=0
 assert w.step(1)==-.15
 w.position=9
 assert w.step(1)==1 and w.eaten==1 and w.done
 assert w.step(1)==0
 w=World(1,limit=1);w.position=11
 assert w.step(0)==-.2 and w.missed==1 and w.done

def test_policy_update_and_silence():
 p=Policy(3);x=np.array([1.,0.,0.]);before=p.weights.copy()
 p.update(x,1,1,x,True)
 assert np.array_equal(before[:,0],p.weights[:,0])
 assert p.weights[0,1]>before[0,1]
 frozen=p.weights.copy();p.action(x)
 assert np.array_equal(frozen,p.weights)
 assert p.action(np.zeros(3))==0

def test_motor_annotation_and_zero_activity():
 class Brain:
  cell_type=np.array(['Ti flexor MN','DLMn a, b','unknown','Ti flexor MN'])
  superclass=np.array(['vnc_motor']*4)
  side=np.array(['L','R','L','R'])
 groups=motor_groups(Brain(),np.array([3]))
 assert groups['legs_L'].tolist()==[0]
 assert groups['wings_R'].tolist()==[1]
 assert len(groups['legs_R'])==0
 assert all(v['rate']==0 for v in motor_activity(np.zeros(4),groups,12).values())
 assert motor_activity(np.array([6,0,0,0]),groups,12)['legs_L']['rate']==.5

def test_evaluation_never_updates_policy():
 p=Policy(12)
 weights=p.weights.copy()
 bank=np.repeat(np.eye(12)[None,:,:],2,axis=0)
 result=evaluate(p,bank,[8000,8001])
 assert result['foods']==40
 assert np.array_equal(weights,p.weights)

def test_wrong_action_does_not_end_food_early():
 w=World(11)
 w.position=3
 old_completed=w.completed
 assert w.step(1)==-.15
 assert w.completed==old_completed and w.mistakes==1
